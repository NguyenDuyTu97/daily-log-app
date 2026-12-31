import { shiftMonth } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import type { DayPart } from "./validation";

export type Expense = {
  id: string;
  dayPart: DayPart | null;
  description: string;
  amount: number;
  categoryId: string;
};

/** Các khoản trong ngày, mới ghi ở trên. Không tải được thì trả về null để form vẫn dùng được. */
export async function listDay(date: string): Promise<Expense[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("expenses")
    .select("id, dayPart:day_part, description, amount, categoryId:category_id")
    .eq("spent_on", date)
    .order("created_at", { ascending: false });
  if (error) {
    console.error("listDay", error.code);
    return null;
  }
  return data;
}

/** Tổng từng ngày có chi trong tháng, mới nhất ở trên (F2.1). */
export async function listDailyTotals(month: string): Promise<{ date: string; total: number }[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("daily_totals")
    .select("date:spent_on, total")
    .gte("spent_on", `${month}-01`)
    .lt("spent_on", `${shiftMonth(month, 1)}-01`)
    .order("spent_on", { ascending: false });
  if (error) throw new Error(`listDailyTotals ${error.code}`);
  return data;
}
