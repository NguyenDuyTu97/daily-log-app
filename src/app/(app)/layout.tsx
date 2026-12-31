import { BottomNav } from "@/components/bottom-nav";
import { requireUser } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireUser();

  return (
    <div className="mx-auto flex min-h-dvh max-w-[430px] flex-col">
      <main className="flex flex-1 flex-col gap-3.5 p-4">{children}</main>
      <BottomNav />
    </div>
  );
}
