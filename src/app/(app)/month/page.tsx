import { Suspense } from "react";
import { MonthSwitcher } from "@/components/month-switcher";
import { MonthDays } from "@/features/expenses/month-days";
import { monthParam } from "@/lib/dates";
import Loading from "../loading";

export default async function MonthPage({ searchParams }: PageProps<"/month">) {
  const month = monthParam((await searchParams).m);

  return (
    <>
      <MonthSwitcher path="/month" month={month} />
      <Suspense key={month} fallback={<Loading />}>
        <MonthDays month={month} />
      </Suspense>
    </>
  );
}
