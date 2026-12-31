import { redirect } from "next/navigation";
import { BackLink } from "@/components/back-link";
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
      <BackLink href={`/month?m=${month}`}>{formatMonth(month)}</BackLink>
      <h1 className="text-[22px] font-bold">Ngày {formatDate(date)}</h1>
      <DayScreen date={date} rows={rows} categories={categories} />
    </>
  );
}
