// Ngày là chuỗi YYYY-MM-DD, tháng là chuỗi YYYY-MM. Không đổi qua Date để tránh lệch múi giờ.

const vietnamDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Ho_Chi_Minh",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function today(now: Date = new Date()): string {
  const parts = Object.fromEntries(vietnamDate.formatToParts(now).map((p) => [p.type, p.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function isDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** "2026-12-29" → "29/12/2026" */
export function formatDate(date: string): string {
  return date.split("-").reverse().join("/");
}

/** "2026-12" → "Tháng 12/2026" */
export function formatMonth(month: string): string {
  return `Tháng ${Number(month.slice(5, 7))}/${month.slice(0, 4)}`;
}

export function isMonth(value: string): boolean {
  return /^[12]\d{3}-(0[1-9]|1[0-2])$/.test(value);
}

/** Tháng trên đường dẫn; thiếu hoặc sai thì lấy tháng hiện tại. */
export function monthParam(value: string | string[] | undefined): string {
  return typeof value === "string" && isMonth(value) ? value : monthOf(today());
}

export function monthOf(date: string): string {
  return date.slice(0, 7);
}

export function shiftMonth(month: string, delta: number): string {
  const index = Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1 + delta;
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}`;
}
