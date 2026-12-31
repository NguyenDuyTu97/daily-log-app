import { AMOUNT_ERROR, checkDescription } from "@/features/expenses/validation";
import { parseThousands } from "@/lib/money";

/** Như người dùng gõ; số tiền theo nghìn đồng, ngày cảnh báo để trống được. */
export type TemplateInput = {
  id: string;
  description: string;
  amount: string;
  categoryId: string | null;
  remindAfterDay: string;
};

export type TemplateErrors = Partial<Record<keyof TemplateInput, string>>;
type ValidTemplate = { description: string; amount: number; categoryId: string; remindAfterDay: number | null };

/** Dùng chung cho form và server. */
export function validateTemplate(
  input: TemplateInput,
): { ok: true; value: ValidTemplate } | { ok: false; fieldErrors: TemplateErrors } {
  const fieldErrors: TemplateErrors = {};
  const description = input.description.trim();
  const amount = parseThousands(input.amount);
  const day = input.remindAfterDay.trim();
  const { categoryId } = input;

  const descriptionError = checkDescription(description);
  if (descriptionError) fieldErrors.description = descriptionError;
  if (amount === null) fieldErrors.amount = AMOUNT_ERROR;
  if (!categoryId) fieldErrors.categoryId = "Chọn một danh mục.";
  if (day && !(/^\d{1,2}$/.test(day) && Number(day) >= 1 && Number(day) <= 27)) {
    fieldErrors.remindAfterDay = "Ngày cảnh báo từ 1 đến 27.";
  }

  if (amount === null || !categoryId || Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors };
  return { ok: true, value: { description, amount, categoryId, remindAfterDay: day ? Number(day) : null } };
}
