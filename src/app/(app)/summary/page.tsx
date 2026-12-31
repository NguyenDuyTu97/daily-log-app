import { Suspense } from "react";
import { MonthSwitcher } from "@/components/month-switcher";
import { MonthSummary } from "@/features/summary/month-summary";
import { monthParam } from "@/lib/dates";
import Loading from "../loading";

export default async function SummaryPage({ searchParams }: PageProps<"/summary">) {
  const month = monthParam((await searchParams).m);

  return (
    <>
      <MonthSwitcher path="/summary" month={month} />
      <Suspense key={month} fallback={<Loading />}>
        <MonthSummary month={month} />
      </Suspense>
    </>
  );
}
