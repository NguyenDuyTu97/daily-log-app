import { shiftMonth } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";

export type MonthPlan = {
  income: number | null;
  /** Theo id danh mục; không có nghĩa là chưa đặt. */
  budgets: Record<string, number>;
  previousBudgets: Record<string, number>;
};

export async function getMonthPlan(month: string): Promise<MonthPlan> {
  const current = `${month}-01`;
  const previous = `${shiftMonth(month, -1)}-01`;
  const supabase = await createClient();
  const [income, budgets] = await Promise.all([
    supabase.from("incomes").select("amount").eq("month", current).maybeSingle(),
    supabase.from("budgets").select("category_id, month, amount").in("month", [previous, current]),
  ]);
  if (income.error || budgets.error) throw new Error(`getMonthPlan ${(income.error ?? budgets.error)?.code}`);

  const of = (target: string) =>
    Object.fromEntries(
      budgets.data.filter((row) => row.month === target).map((row) => [row.category_id, row.amount]),
    ) as Record<string, number>;
  return { income: income.data?.amount ?? null, budgets: of(current), previousBudgets: of(previous) };
}
