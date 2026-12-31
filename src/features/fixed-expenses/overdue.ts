import type { PendingFixedExpense } from "./queries";

export type OverdueMessage = { id: string; text: string };

/** Mẫu đã quá ngày cảnh báo mà tháng này chưa ghi, chưa bỏ qua (F3.7). */
export function overdueMessages(pending: PendingFixedExpense[], today: string): OverdueMessage[] {
  const month = Number(today.slice(5, 7));
  const day = Number(today.slice(8, 10));
  return pending
    .filter(({ remindAfterDay }) => remindAfterDay !== null && day > remindAfterDay)
    .map(({ id, description, remindAfterDay }) => ({
      id,
      text: `${description} tháng ${month} chưa ghi (hạn ngày ${remindAfterDay})`,
    }));
}
