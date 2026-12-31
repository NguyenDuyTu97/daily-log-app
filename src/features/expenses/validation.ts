import { isDate } from "@/lib/dates";
import { parseThousands } from "@/lib/money";

export const DAY_PARTS = { morning: "Sáng", noon: "Trưa", evening: "Tối" } as const;
export type DayPart = keyof typeof DAY_PARTS;

export type ExpenseInput = {
  id: string;
  spentOn: string;
  dayPart: DayPart | null;
  description: string;
  /** Như người dùng gõ, đơn vị nghìn đồng. */
  amount: string;
  categoryId: string | null;
};

export type ValidExpense = Omit<ExpenseInput, "amount" | "categoryId"> & { amount: number; categoryId: string };
export type ExpenseErrors = Partial<Record<keyof ExpenseInput, string>>;

export const MAX_DESCRIPTION = 200;
export const AMOUNT_ERROR = "Nhập số tiền lớn hơn 0, tối đa 1.000.000 (nghìn đồng).";

/** Nhận nội dung đã bỏ khoảng trắng hai đầu. */
export function checkDescription(description: string): string | undefined {
  if (!description) return "Nhập nội dung.";
  if (description.length > MAX_DESCRIPTION) return `Nội dung tối đa ${MAX_DESCRIPTION} ký tự.`;
}

/** Dùng chung cho form và server. */
export function validateExpense(
  input: ExpenseInput,
): { ok: true; value: ValidExpense } | { ok: false; fieldErrors: ExpenseErrors } {
  const fieldErrors: ExpenseErrors = {};
  const description = input.description.trim();
  const amount = parseThousands(input.amount);
  const { categoryId } = input;

  if (!isDate(input.spentOn)) fieldErrors.spentOn = "Chọn ngày.";
  const descriptionError = checkDescription(description);
  if (descriptionError) fieldErrors.description = descriptionError;
  if (amount === null) fieldErrors.amount = AMOUNT_ERROR;
  if (!categoryId) fieldErrors.categoryId = "Chọn một danh mục.";

  if (amount === null || !categoryId || Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors };
  return { ok: true, value: { ...input, description, amount, categoryId } };
}
