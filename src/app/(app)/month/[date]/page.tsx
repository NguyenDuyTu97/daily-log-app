import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon } from "@/components/icon";
import { listCategories } from "@/features/categories/queries";
import { DayScreen } from "@/features/expenses/day-screen";
import { listDay } from "@/features/expenses/queries";
import { formatDate, formatMonth, isDate, monthOf } from "@/lib/dates";

export default async function DayPage({ params }: PageProps<"/month/[date]">) {
  const { date } = await params;
  if (!isDate(date)) redirect("/month");

  const [categories, rows] = await Promise.all([listCategories(), listDay(date)]);
  if (!rows) throw new Error("DayPage");
  const month = monthOf(date);

  return (
    <>
      <Link href={`/month?m=${month}`} className="flex min-h-11 items-center gap-1.5 self-start font-semibold text-primary">
        <Icon name="previous" />
        {formatMonth(month)}
      </Link>
      <h1 className="text-[22px] font-bold">Ngày {formatDate(date)}</h1>
      <DayScreen date={date} rows={rows} categories={categories} />
    </>
  );
}
