import { GoogleGenAI } from "@google/genai";
import { overLimit } from "@/lib/limit";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const text = { type: ["string", "null"] };
const schema = {
  type: "object",
  properties: {
    meeting_title: { type: "string" },
    project: text,
    summary: { type: "string" },
    tasks: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          owner: text,
          due_date: { ...text, description: "YYYY-MM-DD" },
          priority: { type: "string", enum: ["high", "medium", "low"] },
          estimate_minutes: { type: "integer" },
        },
        required: ["title", "owner", "due_date", "priority", "estimate_minutes"],
      },
    },
  },
  required: ["meeting_title", "project", "summary", "tasks"],
};

export async function POST(req: Request) {
  const { notes, meetingDate } = await req.json();
  if (!notes || !meetingDate) {
    return Response.json({ error: "Notes and date are required" }, { status: 400 });
  }
  if (notes.length > 20000) {
    return Response.json({ error: "Those notes are too long" }, { status: 400 });
  }

  const blocked = await overLimit();
  if (blocked) return blocked;

  // The next 15 days with weekday names, so the model doesn't guess dates
  const calendar = Array.from({ length: 15 }, (_, i) => {
    const d = new Date(`${meetingDate}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + i);
    const day = d.toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" });
    return `${day} ${d.toISOString().slice(0, 10)}`;
  }).join("\n");

  const ask = (model: string) => ai.models.generateContent({
    model,
    contents: `Summarise these notes in 2 or 3 sentences and extract the action items.
The meeting date is ${meetingDate}.
Use this calendar to turn words like "Friday" into dates:
${calendar}
When the writer says "I" or "I'll", set the owner to "Me".
If no date or owner is given, use null. Never guess them.
Give the notes a short meeting title of up to 6 words.
Name the project or topic in 1 to 3 words. If it isn't clear, use null.
Estimate the minutes each task needs. Always give a number from 5 to 480, never 0.
Set priority using these rules:
- high: urgent, blocking others, a broken feature, or due within 2 days of the meeting
- low: "at some point", "later", "if there's time" or nice to have
- medium: everything else

Notes:
${notes}`,
    config: { responseMimeType: "application/json", responseJsonSchema: schema },
  });

  try {
    // If the main model is busy, fall back to the lighter one
    const res = await ask("gemini-3.8-flash")
      .catch(() => ask("gemini-3.5-flash-lite"));
    return Response.json(JSON.parse(res.text ?? ""));
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Extraction failed. Please try again." }, { status: 500 });
  }
}