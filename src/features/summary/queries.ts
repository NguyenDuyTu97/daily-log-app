import { createClient } from "@/lib/supabase/server";

/** Tổng chi trong tháng theo id danh mục. */
export async function getSpentByCategory(month: string): Promise<Record<string, number>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("monthly_category_totals")
    .select("category_id, total")
    .eq("month", `${month}-01`);
  if (error) throw new Error(`getSpentByCategory ${error.code}`);
  return Object.fromEntries(data.map((row) => [row.category_id, row.total]));
}
