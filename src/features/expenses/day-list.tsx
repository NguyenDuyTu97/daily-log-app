import { Card } from "@/components/card";
import { LoadError } from "@/components/load-error";
import type { Category } from "@/features/categories/queries";
import { formatMoney } from "@/lib/money";
import { ExpenseSummary } from "./expense-summary";
import type { Expense } from "./queries";

export type DayState = { status: "loading" } | { status: "error" } | { status: "ready"; rows: Expense[] };

type Props = { title: string; day: DayState; categories: Category[]; onRetry: () => void };

export function DayList({ title, day, categories, onRetry }: Props) {
  return (
    <section aria-label={title} className="flex flex-col gap-3.5">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-bold">{title}</h2>
        {day.status === "ready" && (
          <strong data-testid="day-total">{formatMoney(day.rows.reduce((sum, row) => sum + row.amount, 0))}</strong>
        )}
      </div>
      {day.status === "loading" && <Card role="status">Đang tải…</Card>}
      {day.status === "error" && <LoadError onRetry={onRetry} />}
      {day.status === "ready" && day.rows.length === 0 && <Card>Ngày này chưa có khoản nào.</Card>}
      {day.status === "ready" && day.rows.length > 0 && (
        <ul className="rounded-[14px] border border-line bg-white px-3.5 py-1">
          {day.rows.map((row) => (
            <li key={row.id} className="border-b border-line py-2.5 last:border-0">
              <ExpenseSummary expense={row} categories={categories} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
