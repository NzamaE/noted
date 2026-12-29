import { GoogleGenAI } from "@google/genai";
import { createClient } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase-server";
import { overLimit } from "@/lib/limit";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const schema = {
  type: "array",
  items: {
    type: "object",
    properties: { id: { type: "string" }, reason: { type: "string" } },
    required: ["id", "reason"],
  },
};

export async function POST(req: Request) {
  const { today, hours } = await req.json();
  const db = await supabaseServer();
  const { data, error } = await db.from("tasks")
    .select("id, title, owner, due_date, priority, estimate_minutes")
    .eq("status", "open");
  if (error) return Response.json({ error: error.message }, { status: 500 });

  // Only plan my own tasks, or ones nobody owns yet
  const tasks = data.filter((t) => !t.owner || t.owner === "Me");
  if (!tasks.length) return Response.json([]);
  const blocked = await overLimit();
  if (blocked) return blocked;
  const ask = (model: string) => ai.models.generateContent({
    model,
    contents: `Today is ${today}. I have ${hours} hours.
Put these tasks in the order I should do them today, most important first.
Consider overdue dates, deadlines and priority. Give a short reason for each.
High priority tasks come before medium ones, unless a deadline is more urgent.
${JSON.stringify(tasks)}`,
    config: { responseMimeType: "application/json", responseJsonSchema: schema },
  });

  try {
    const res = await ask("gemini-3.8-flash")
      .catch(() => ask("gemini-3.5-flash-lite"));
    const picks: { id: string; reason: string }[] = JSON.parse(res.text ?? "[]");

    // Check the AI: real tasks only, no repeats, within my hours
    let left = hours * 60;
    const used = new Set<string>();
    const plan = picks.flatMap((p) => {
      const t = tasks.find((x) => x.id === p.id);
      const mins = t?.estimate_minutes || 30;
      if (!t || used.has(t.id) || mins > left) return [];
      used.add(t.id);
      left -= mins;
      return [{ id: t.id, title: t.title, minutes: mins, reason: p.reason }];
    });
    const { error: saveError } = await db.from("plans")
      .upsert({ day: today, items: plan }, { onConflict: "user_id,day" });
    if (saveError) console.error(saveError);
    return Response.json(plan);
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Planning failed. Please try again." }, { status: 500 });
  }
}
export async function GET(req: Request) {
  const day = new URL(req.url).searchParams.get("day");
  const db = await supabaseServer();
  const { data } = await db.from("plans").select("items").eq("day", day).maybeSingle();
  return Response.json(data?.items ?? []);
}