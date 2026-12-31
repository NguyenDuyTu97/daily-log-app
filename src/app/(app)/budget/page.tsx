import { Suspense } from "react";
import { BackLink } from "@/components/back-link";
import { MonthSwitcher } from "@/components/month-switcher";
import { BudgetForm } from "@/features/budget/budget-form";
import { getMonthPlan } from "@/features/budget/queries";
import { listCategories } from "@/features/categories/queries";
import { monthParam } from "@/lib/dates";
import Loading from "../loading";

export default async function BudgetPage({ searchParams }: PageProps<"/budget">) {
  const month = monthParam((await searchParams).m);

  return (
    <>
      <BackLink href="/more">Thêm</BackLink>
      <MonthSwitcher path="/budget" month={month} />
      <Suspense key={month} fallback={<Loading />}>
        <MonthBudget month={month} />
      </Suspense>
    </>
  );
}

async function MonthBudget({ month }: { month: string }) {
  const [categories, plan] = await Promise.all([listCategories(), getMonthPlan(month)]);
  return <BudgetForm month={month} plan={plan} categories={categories} />;
}
