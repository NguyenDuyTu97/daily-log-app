import { BackLink } from "@/components/back-link";
import { listCategories } from "@/features/categories/queries";
import { FixedExpensesScreen } from "@/features/fixed-expenses/fixed-expenses-screen";
import { listFixedExpenses, listPending } from "@/features/fixed-expenses/queries";
import { monthOf, today } from "@/lib/dates";

export default async function FixedExpensesPage() {
  const date = today();
  const month = monthOf(date);
  const [categories, templates, pending] = await Promise.all([
    listCategories(),
    listFixedExpenses(),
    listPending(month),
  ]);

  return (
    <>
      <BackLink href="/more">Thêm</BackLink>
      <h1 className="text-[22px] font-bold">Khoản cố định</h1>
      <FixedExpensesScreen today={date} month={month} pending={pending} templates={templates} categories={categories} />
    </>
  );
}
