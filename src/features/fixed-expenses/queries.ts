import { unstable_rethrow } from "next/navigation";
import { monthOf } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import { overdueMessages, type OverdueMessage } from "./overdue";

export type FixedExpense = {
  id: string;
  description: string;
  categoryId: string;
  amount: number;
  remindAfterDay: number | null;
};

/** Mẫu chưa ghi trong tháng; amount là số tiền gợi ý. */
export type PendingFixedExpense = FixedExpense;

export async function listFixedExpenses(): Promise<FixedExpense[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("fixed_expenses")
    .select("id, description, categoryId:category_id, amount:default_amount, remindAfterDay:remind_after_day")
    .order("created_at");
  if (error) throw new Error(`listFixedExpenses ${error.code}`);
  return data;
}

export async function listPending(month: string): Promise<PendingFixedExpense[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .rpc("pending_fixed_expenses", { p_month: `${month}-01` })
    .select("id, description, categoryId:category_id, amount, remindAfterDay:remind_after_day");
  if (error) throw new Error(`listPending ${error.code}`);
  return data as unknown as PendingFixedExpense[];
}

/** Không tải được thì coi như không có cảnh báo, để vẫn nhập chi tiêu bình thường. */
export async function listOverdue(today: string): Promise<OverdueMessage[]> {
  try {
    return overdueMessages(await listPending(monthOf(today)), today);
  } catch (error) {
    // Lỗi nội bộ Next.js dùng để điều khiển việc dựng trang thì không được nuốt.
    unstable_rethrow(error);
    console.error("listOverdue", error instanceof Error ? error.message : "unknown");
    return [];
  }
}
