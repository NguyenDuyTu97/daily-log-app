import { createClient } from "@supabase/supabase-js";
import { env, testUser } from "./env";

export const connect = () =>
  createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"), {
    auth: { persistSession: false },
  });

export async function connectAs(key: "A" | "B") {
  const client = connect();
  const { data, error } = await client.auth.signInWithPassword(testUser(key));
  if (error) throw error;
  return { client, id: data.user.id };
}
