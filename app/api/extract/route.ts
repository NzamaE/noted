import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const schema = {
  type: "array",
  items: {
    type: "object",
    properties: {
      title: { type: "string" },
      owner: { type: ["string", "null"] },
      due_date: { type: ["string", "null"], description: "YYYY-MM-DD" },
      priority: { type: "string", enum: ["high", "medium", "low"] },
      estimate_minutes: { type: "integer" },
    },
    required: ["title", "owner", "due_date", "priority", "estimate_minutes"],
  },
};

export async function POST(req: Request) {
  const { notes, meetingDate } = await req.json();
  if (!notes || !meetingDate) {
    return Response.json({ error: "Notes and date are required" }, { status: 400 });
  }

  try {
    const res = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: `Extract the action items from these meeting notes.
The meeting date is ${meetingDate}. Work out relative dates from it.When the writer says "I" or "I'll", set the owner to "Me".
If no date or owner is mentioned, use null.

Notes:
${notes}`,
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: schema,
      },
    });
    return Response.json(JSON.parse(res.text ?? "[]"));
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Extraction failed" }, { status: 500 });
  }
}