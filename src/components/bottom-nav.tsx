"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./icon";

const ITEMS: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Nhập", icon: "plus" },
  { href: "/month", label: "Tháng", icon: "calendar" },
  { href: "/summary", label: "Tổng kết", icon: "chart" },
  { href: "/more", label: "Thêm", icon: "menu" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Chính" className="sticky bottom-0 grid grid-cols-4 border-t border-line bg-white">
      {ITEMS.map(({ href, label, icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-15 flex-col items-center justify-center gap-0.5 border-t-3 text-sm ${
              active ? "border-primary font-bold text-primary" : "border-transparent font-medium text-muted"
            }`}
          >
            <Icon name={icon} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
