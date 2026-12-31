import type { Category } from "@/features/categories/queries";
import { formatMoney } from "@/lib/money";

type Input = {
  categories: Category[];
  /** Tổng chi và ngân sách theo id danh mục; không có nghĩa là chưa chi hoặc chưa đặt. */
  spent: Record<string, number>;
  budgets: Record<string, number>;
  income: number | null;
};

export function summarize({ categories, spent: spentById, budgets, income }: Input) {
  const total = categories.reduce((sum, { id }) => sum + (spentById[id] ?? 0), 0);

  const rows = categories.map(({ id, name }) => {
    const spent = spentById[id] ?? 0;
    const budget = budgets[id];
    const percent = total === 0 ? 0 : Math.round((spent * 1000) / total) / 10;
    const over = budget !== undefined && spent > budget;
    return {
      id,
      name,
      spent,
      percent,
      share: `${String(percent).replace(".", ",")}%`,
      over,
      status:
        budget === undefined
          ? "Ngân sách: Chưa đặt"
          : over
            ? `Vượt ${formatMoney(spent - budget)}`
            : `Còn lại ${formatMoney(budget - spent)}`,
    };
  });

  return { total, rows, balance: income === null ? null : income - total };
}
