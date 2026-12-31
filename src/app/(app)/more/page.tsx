import Link from "next/link";
import { Button } from "@/components/button";
import { Icon, type IconName } from "@/components/icon";
import { signOut } from "@/features/auth/actions";

const ITEMS: { href: string; label: string; hint: string; icon: IconName }[] = [
  { href: "/fixed-expenses", label: "Khoản cố định", hint: "Tiền nhà, mạng, quỹ hàng tháng", icon: "repeat" },
  { href: "/budget", label: "Thu nhập và ngân sách", hint: "Nhập thu nhập, đặt mức chi từng tháng", icon: "wallet" },
  { href: "/categories", label: "Danh mục", hint: "Thêm, đổi tên, xoá", icon: "tag" },
];

export default function MorePage() {
  return (
    <>
      <h1 className="text-[22px] font-bold">Thêm</h1>
      <ul className="rounded-[14px] border border-line bg-white px-3.5 py-1">
        {ITEMS.map(({ href, label, hint, icon }) => (
          <li key={href} className="border-b border-line last:border-0">
            <Link href={href} className="flex min-h-17 flex-col justify-center py-2">
              <span className="flex items-center gap-1.5 font-semibold">
                <Icon name={icon} />
                {label}
              </span>
              <span className="text-sm text-muted">{hint}</span>
            </Link>
          </li>
        ))}
      </ul>
      <form action={signOut} className="flex flex-col">
        <Button type="submit" variant="secondary" icon="signOut">
          Đăng xuất
        </Button>
      </form>
    </>
  );
}
