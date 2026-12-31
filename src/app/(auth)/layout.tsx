export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto flex min-h-dvh max-w-[430px] flex-col gap-3.5 p-4 pt-20">{children}</main>;
}
