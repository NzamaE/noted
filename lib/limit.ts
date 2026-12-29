import { supabaseServer } from "./supabase-server";

export async function overLimit() {
  const db = await supabaseServer();
  const { data, error } = await db.rpc("use_ai");
  if (error) console.error(error);
  if (data === true) return null;
  return Response.json(
    { error: "AI limit reached for now. Please try again tomorrow." },
    { status: 429 });
}