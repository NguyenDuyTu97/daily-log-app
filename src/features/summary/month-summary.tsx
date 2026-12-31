import { Card } from "@/components/card";
import { getMonthPlan } from "@/features/budget/queries";
import { listCategories } from "@/features/categories/queries";
import { formatMoney } from "@/lib/money";
import { getSpentByCategory } from "./queries";
import { summarize } from "./summarize";

/** Chỉ để xem; thu nhập và ngân sách sửa ở màn "Thu nhập và ngân sách" (F6.4). */
export async function MonthSummary({ month }: { month: string }) {
  const [categories, spent, plan] = await Promise.all([
    listCategories(),
    getSpentByCategory(month),
    getMonthPlan(month),
  ]);
  const { total, rows, balance } = summarize({ categories, spent, budgets: plan.budgets, income: plan.income });

  if (total === 0) return <Card>Tháng này chưa có khoản chi để tổng kết.</Card>;

  return (
    <>
      <dl className="flex flex-col gap-2 rounded-[14px] border border-line bg-white p-3.5">
        <div className="flex justify-between gap-2">
          <dt>Thu nhập</dt>
          <dd className="font-bold">{plan.income === null ? "Chưa nhập thu nhập" : formatMoney(plan.income)}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt>Tổng chi</dt>
          <dd className="font-bold">{formatMoney(total)}</dd>
        </div>
        {balance !== null && (
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 border-t border-line pt-2">
            <dt>Số dư</dt>
            <dd className={`text-[26px] font-bold ${balance < 0 ? "text-danger" : "text-primary"}`}>
              {balance < 0 && "−"}
              {formatMoney(Math.abs(balance))}
            </dd>
          </div>
        )}
      </dl>
      <ul className="rounded-[14px] border border-line bg-white px-3.5 py-1">
        {rows.map((row) => (
          <li key={row.id} className="flex flex-col gap-1.5 border-b border-line py-3 last:border-0">
            <div className="flex justify-between gap-3">
              <span className="min-w-0 font-semibold wrap-anywhere">{row.name}</span>
              <strong className="whitespace-nowrap">{formatMoney(row.spent)}</strong>
            </div>
            <div aria-hidden="true" className="h-2 overflow-hidden rounded bg-line">
              <div className={`h-2 ${row.over ? "bg-danger" : "bg-primary"}`} style={{ width: `${row.percent}%` }} />
            </div>
            <div className="flex flex-wrap justify-between gap-1 text-sm">
              <span className="text-muted">{row.share} tổng chi</span>
              <span className={`font-semibold ${row.over ? "text-danger" : "text-primary"}`}>{row.status}</span>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
