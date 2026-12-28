import { createClient } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase-server";

export async function POST(req: Request) {
  const db = await supabaseServer();
  const { title, meetingDate, notes, summary, project, tasks } = await req.json();

  const { data: meeting, error } = await db
    .from("meetings")
    .insert({ title, meeting_date: meetingDate, notes, summary, project })
    .select("id")
    .single();

  if (error) {
    console.error(error);
    return Response.json({ error: error.message }, { status: 500 });
  }

  const { error: taskError } = await db
    .from("tasks")
    .insert(tasks.map((t: object) => ({ ...t, meeting_id: meeting.id })));

  if (taskError) {
    console.error(taskError);
    await db.from("meetings").delete().eq("id", meeting.id);
    return Response.json({ error: taskError.message }, { status: 500 });
  }

  return Response.json({ ok: true });
}