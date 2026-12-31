import { createClient } from "@/lib/supabase/server";

export type Category = { id: string; name: string; icon: string };

export async function listCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, icon")
    .order("sort_order")
    .order("created_at");
  if (error) throw new Error(`listCategories ${error.code}`);
  return data;
}
