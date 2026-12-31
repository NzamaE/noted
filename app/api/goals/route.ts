import { GoogleGenAI } from "@google/genai";
import { supabaseServer } from "@/lib/supabase-server";
import { overLimit } from "@/lib/limit";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function askJson(contents: string, item: object) {
  const run = (model: string) => ai.models.generateContent({
    model, contents,
    config: { responseMimeType: "application/json", responseJsonSchema: { type: "array", items: item } },
  });
  const res = await run("gemini-3.5-flash-lite").catch(() => run("gemini-3.8-flash"));
  return JSON.parse(res.text ?? "[]");
}

const str = { type: "string" };
const fail = (message: string) => Response.json({ error: message }, { status: 500 });

export async function GET() {
  const db = await supabaseServer();
  const goals = await db.from("goals").select("*").order("created_at");
  const tasks = await db.from("tasks").select("*");
  const error = goals.error ?? tasks.error;
  return error ? fail(error.message) : Response.json({ goals: goals.data, tasks: tasks.data });
}

export async function POST(req: Request) {
  const { action, text, goals } = await req.json();
  const db = await supabaseServer();

  if (action === "save") {
    const { error } = await db.from("goals")
      .insert(goals.map((g: { title: string; period: string }) => ({ title: g.title, period: g.period })));
    return error ? fail(error.message) : Response.json({ ok: true });
  }

  if (action === "find" && (!text || text.length > 20000)) return fail("Paste a shorter goals document");
  const blocked = await overLimit();
  if (blocked) return blocked;

  try {
    if (action === "find") {
      return Response.json(await askJson(
        `List the goals in this document as short titles. Don't invent any.\n${text}`,
        { type: "object", properties: { title: str }, required: ["title"] }));
    }

    const all = await db.from("goals").select("id, title");
    const mine = await db.from("tasks").select("id, title").or("owner.is.null,owner.eq.Me")
      .order("created_at", { ascending: false }).limit(100);
    if (!all.data?.length || !mine.data?.length) return fail("Add a goal and some tasks first");

    const links: { task_id: string; goal_id: string; reason: string }[] = await askJson(
      `Link each task to the goal it clearly supports, with a reason under 12 words.
Leave out tasks that don't clearly support a goal.
Goals: ${JSON.stringify(all.data)}
Tasks: ${JSON.stringify(mine.data)}`,
      { type: "object", properties: { task_id: str, goal_id: str, reason: str },
        required: ["task_id", "goal_id", "reason"] });

    for (const task of mine.data) {
      // Only accept goals that really exist
      const link = links.find((l) => l.task_id === task.id && all.data.some((g) => g.id === l.goal_id));
      const { error } = await db.from("tasks")
        .update({ goal_id: link?.goal_id ?? null, goal_reason: link?.reason ?? null }).eq("id", task.id);
      if (error) return fail(error.message);
    }
    return Response.json({ ok: true });
  } catch (e) {
    console.error(e);
    return fail("The AI request failed. Please try again.");
  }
}

export async function PATCH(req: Request) {
  const { id, title, period } = await req.json();
  const db = await supabaseServer();
  const { error } = await db.from("goals").update({ title, period }).eq("id", id);
  return error ? fail(error.message) : Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  const { id } = await req.json();
  const db = await supabaseServer();
  const { error } = await db.from("goals").delete().eq("id", id);
  return error ? fail(error.message) : Response.json({ ok: true });
}