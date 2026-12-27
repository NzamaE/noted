import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

const db = () =>
  createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!);

export async function GET() {
  const tasks = await db().from("tasks").select("*").order("due_date");
  const meetings = await db().from("meetings")
    .select("id, title, meeting_date, summary, notes, project")
    .order("meeting_date", { ascending: false });


  const error = tasks.error ?? meetings.error;
  if (error) return Response.json({ error: error.message }, { status: 500 });

  return Response.json({ tasks: tasks.data, meetings: meetings.data });
}

export async function PATCH(req: Request) {
  const { id, status } = await req.json();
  const { error } = await db().from("tasks").update({ status }).eq("id", id);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ ok: true });
}