import { GoogleGenAI } from "@google/genai";
import { createClient } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase-server";
import { overLimit } from "@/lib/limit";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const schema = {
  type: "object",
  properties: {
    answer: { type: "string" },
    source_ids: { type: "array", items: { type: "string" } },
  },
  required: ["answer", "source_ids"],
};

export async function POST(req: Request) {
  const { question, today } = await req.json();
  if (!question) return Response.json({ error: "Ask a question" }, { status: 400 });

  const db = await supabaseServer();
  const { data, error } = await db.from("meetings")
    .select("id, title, meeting_date, notes, tasks(title, owner, due_date, status)")
    .order("meeting_date", { ascending: false })
    .limit(30);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  const blocked = await overLimit();
  if (blocked) return blocked;
  const ask = (model: string) => ai.models.generateContent({
    model,
    contents: `Today is ${today}. Answer the question using only the notes below.
"Me" or "I" in the notes means the person asking.
Task status shows what is open or done.
If a task exists but has no due date or owner, say that none was given, and list its note in source_ids.
Match the meaning, not the exact words.
Only if nothing is related, say you couldn't find it in the notes and give no source_ids.
List the ids of the notes you used in source_ids, not in the answer.

Notes: ${JSON.stringify(data)}

Question: ${question}`,
    config: { responseMimeType: "application/json", responseJsonSchema: schema },
  });

  try {
    const res = await ask("gemini-3.8-flash").catch(() => ask("gemini-3.5-flash-lite"));
    const out: { answer: string; source_ids: string[] } = JSON.parse(res.text ?? "");
    // Only show sources that really exist
    const sources = data.filter((m) => out.source_ids.includes(m.id))
      .map(({ id, title, meeting_date, notes }) => ({ id, title, meeting_date, notes }));
    return Response.json({ answer: out.answer, sources });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Couldn't answer. Please try again." }, { status: 500 });
  }
}