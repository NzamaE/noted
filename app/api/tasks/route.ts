import { createClient } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase-server";



export async function GET() {
  const db = await supabaseServer();
  const tasks = await db.from("tasks").select("*").order("due_date");
  const meetings = await db.from("meetings")
    .select("id, title, meeting_date, summary, notes, project")
    .order("meeting_date", { ascending: false });


  const error = tasks.error ?? meetings.error;
  if (error) return Response.json({ error: error.message }, { status: 500 });

  return Response.json({ tasks: tasks.data, meetings: meetings.data });
}

export async function PATCH(req: Request) {
  const db = await supabaseServer();
  const { id, status } = await req.json();
  const { error } = await db.from("tasks")
    .update({ status, completed_at: status === "done" ? new Date().toISOString() : null })
    .eq("id", id); if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ ok: true });
}