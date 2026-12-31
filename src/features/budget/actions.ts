"use server";

import { revalidatePath } from "next/cache";
import { isMonth } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import { validatePlan, type PlanInput } from "./validation";

export type PlanResult = { ok: true } | { ok: false; error: string };

export async function saveMonthPlan(month: string, input: PlanInput): Promise<PlanResult> {
  const plan = validatePlan(input);
  if (!plan.ok || !isMonth(month)) return { ok: false, error: "Có số tiền chưa đúng, chưa lưu." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("save_month_plan", {
    p_month: `${month}-01`,
    p_income: plan.income,
    p_budgets: Object.entries(plan.budgets).map(([category_id, amount]) => ({ category_id, amount })),
  });
  if (error) {
    console.error("saveMonthPlan", error.code);
    return {
      ok: false,
      error:
        error.code === "23503"
          ? "Có danh mục không còn nữa, chưa lưu. Hãy tải lại trang."
          : "Chưa lưu được. Thử lại sau ít phút.",
    };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}
