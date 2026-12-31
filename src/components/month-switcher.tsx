import Link from "next/link";
import { formatMonth, shiftMonth } from "@/lib/dates";
import { Icon, type IconName } from "./icon";

/** Tiêu đề tháng kèm nút sang tháng trước, tháng sau. Tháng nằm trên đường dẫn. */
export function MonthSwitcher({ path, month }: { path: string; month: string }) {
  const link = (delta: number, label: string, icon: IconName) => (
    <Link
      href={`${path}?m=${shiftMonth(month, delta)}`}
      aria-label={label}
      className="flex min-h-11 min-w-12 items-center justify-center rounded-[10px] border border-primary bg-white text-primary"
    >
      <Icon name={icon} />
    </Link>
  );

  return (
    <div className="flex items-center justify-between gap-2">
      {link(-1, "Tháng trước", "previous")}
      <h1 className="text-xl font-bold">{formatMonth(month)}</h1>
      {link(1, "Tháng sau", "next")}
    </div>
  );
}
