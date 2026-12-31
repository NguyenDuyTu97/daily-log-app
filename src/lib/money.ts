const MAX_AMOUNT = 1_000_000_000;

/** Đọc số tiền gõ theo nghìn đồng ("12,5" → 12500). Không hợp lệ thì trả về null. */
export function parseThousands(input: string): number | null {
  const match = /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,3}))?$/.exec(input.trim());
  if (!match?.[1]) return null;

  // Ghép chuỗi thay vì nhân số thực để không sai số.
  const amount = Number(match[1].replaceAll(".", "") + (match[2] ?? "").padEnd(3, "0"));
  return amount > 0 && amount <= MAX_AMOUNT ? amount : null;
}

/** Bỏ mọi ký tự không dùng được trong ô tiền. */
export function keepAmountChars(input: string): string {
  return input.replace(/[^\d.,]/g, "");
}

export function formatMoney(amount: number): string {
  return `${String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}đ`;
}
