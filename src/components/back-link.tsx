import Link from "next/link";
import { Icon } from "./icon";

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="flex min-h-11 items-center gap-1.5 self-start font-semibold text-primary">
      <Icon name="previous" />
      {children}
    </Link>
  );
}
