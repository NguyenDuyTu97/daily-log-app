import Link from "next/link";
import { Card } from "@/components/card";
import { formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { listDailyTotals } from "./queries";

/** Tổng cả tháng và tổng từng ngày có chi (F2.1). */
export async function MonthDays({ month }: { month: string }) {
  const days = await listDailyTotals(month);

  if (days.length === 0) {
    return (
      <Card>
        Tháng này chưa có khoản chi.
        <Link href="/" className="font-semibold text-primary underline">
          Ghi khoản đầu tiên
        </Link>
      </Card>
    );
  }

  return (
    <>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-muted">Tổng cả tháng</span>
        <strong data-testid="month-total" className="text-xl">
          {formatMoney(days.reduce((sum, day) => sum + day.total, 0))}
        </strong>
      </div>
      <ul className="rounded-[14px] border border-line bg-white px-3.5 py-1">
        {days.map(({ date, total }) => (
          <li key={date} className="border-b border-line last:border-0">
            <Link href={`/month/${date}`} className="flex min-h-13 items-center justify-between gap-3">
              <span>{formatDate(date)}</span>
              <strong>{formatMoney(total)}</strong>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
