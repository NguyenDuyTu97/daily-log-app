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
