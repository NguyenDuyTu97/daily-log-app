import { parseThousands, toThousandsInput } from "@/lib/money";

/** Như người dùng gõ, đơn vị nghìn đồng; ngân sách theo id danh mục. */
export type PlanInput = { income: string; budgets: Record<string, string> };

type ValidPlan = { ok: true; income: number | null; budgets: Record<string, number | null> };

/** Dùng chung cho form và server. Ô trống là chưa đặt (null). */
export function validatePlan({ income, budgets }: PlanInput): ValidPlan | { ok: false } {
  const isWrong = (text: string) => text.trim() !== "" && parseThousands(text) === null;
  if ([income, ...Object.values(budgets)].some(isWrong)) return { ok: false };

  return {
    ok: true,
    income: parseThousands(income),
    budgets: Object.fromEntries(Object.entries(budgets).map(([id, text]) => [id, parseThousands(text)])),
  };
}

/** Điền các ô đang trống bằng ngân sách tháng trước (F5.2). */
export function copyMissing(current: Record<string, string>, previous: Record<string, number>) {
  return Object.fromEntries(
    Object.entries(current).map(([id, text]) => {
      const amount = previous[id];
      return [id, text.trim() === "" && amount !== undefined ? toThousandsInput(amount) : text];
    }),
  );
}
