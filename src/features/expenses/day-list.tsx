import { Card } from "@/components/card";
import { LoadError } from "@/components/load-error";
import type { Category } from "@/features/categories/queries";
import { formatMoney } from "@/lib/money";
import type { Expense } from "./queries";
import { DAY_PARTS } from "./validation";

export type DayState = { status: "loading" } | { status: "error" } | { status: "ready"; rows: Expense[] };

type Props = { title: string; day: DayState; categories: Category[]; onRetry: () => void };

export function DayList({ title, day, categories, onRetry }: Props) {
  const categoryName = (id: string) => categories.find((category) => category.id === id)?.name;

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
            <li key={row.id} className="flex justify-between gap-3 border-b border-line py-2.5 last:border-0">
              <div className="min-w-0 wrap-anywhere">
                <div>{row.description}</div>
                <div className="text-sm text-muted">
                  {[row.dayPart && DAY_PARTS[row.dayPart], categoryName(row.categoryId)].filter(Boolean).join(" · ")}
                </div>
              </div>
              <strong className="whitespace-nowrap">{formatMoney(row.amount)}</strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
