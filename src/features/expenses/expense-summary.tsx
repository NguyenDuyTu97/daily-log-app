import type { Category } from "@/features/categories/queries";
import { formatMoney } from "@/lib/money";
import type { Expense } from "./queries";
import { DAY_PARTS } from "./validation";

export function ExpenseSummary({ expense, categories }: { expense: Expense; categories: Category[] }) {
  const category = categories.find(({ id }) => id === expense.categoryId)?.name;

  return (
    <span className="flex justify-between gap-3">
      <span className="min-w-0 wrap-anywhere">
        <span className="block">{expense.description}</span>
        <span className="block text-sm text-muted">
          {[expense.dayPart && DAY_PARTS[expense.dayPart], category].filter(Boolean).join(" · ")}
        </span>
      </span>
      <strong className="whitespace-nowrap">{formatMoney(expense.amount)}</strong>
    </span>
  );
}
