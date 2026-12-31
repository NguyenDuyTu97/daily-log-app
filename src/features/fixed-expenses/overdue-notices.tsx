import Link from "next/link";
import { Icon } from "@/components/icon";
import type { OverdueMessage } from "./overdue";

/** Cảnh báo ở màn nhập (F3.7). */
export function OverdueNotices({ messages }: { messages: OverdueMessage[] }) {
  if (messages.length === 0) return null;

  return (
    <div role="status" className="flex flex-col gap-2">
      {messages.map(({ id, text }) => (
        <Link
          key={id}
          href="/fixed-expenses"
          className="flex min-h-11 items-center gap-2 rounded-[10px] border border-danger bg-white px-3.5 py-2 text-[15px] font-semibold text-danger"
        >
          <Icon name="warning" />
          <span className="min-w-0 wrap-anywhere">{text}</span>
        </Link>
      ))}
    </div>
  );
}
