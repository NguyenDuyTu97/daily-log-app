import { listCategories } from "@/features/categories/queries";
import { EntryScreen } from "@/features/expenses/entry-screen";
import { listDay } from "@/features/expenses/queries";
import { OverdueNotices } from "@/features/fixed-expenses/overdue-notices";
import { listOverdue } from "@/features/fixed-expenses/queries";
import { today } from "@/lib/dates";

export default async function EntryPage() {
  const date = today();
  const [categories, day, overdue] = await Promise.all([listCategories(), listDay(date), listOverdue(date)]);

  return (
    <>
      <OverdueNotices messages={overdue} />
      <h1 className="text-[22px] font-bold">Ghi khoản chi</h1>
      <EntryScreen today={date} categories={categories} initialDay={day} />
    </>
  );
}
