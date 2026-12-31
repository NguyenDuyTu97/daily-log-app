"use server";

import { revalidatePath } from "next/cache";
import { AMOUNT_ERROR } from "@/features/expenses/validation";
import { isDate, isMonth } from "@/lib/dates";
import { parseThousands } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";
import { validateTemplate, type TemplateErrors, type TemplateInput } from "./validation";

/** notice: việc đã xong hoặc không còn gì để làm, nhưng cần nói cho người dùng biết. */
export type FixedResult =
  | { ok: true; notice?: string }
  | { ok: false; error?: string; fieldErrors?: TemplateErrors };

const TRY_LATER = "Chưa lưu được. Thử lại sau ít phút.";
const TEMPLATE_GONE = "Mẫu này không còn nữa.";

const refreshPages = () => revalidatePath("/", "layout");

/** Mẫu mới dùng id do form giữ, để thử lại không tạo mẫu trùng. */
export async function saveTemplate(input: TemplateInput, isNew: boolean): Promise<FixedResult> {
  const checked = validateTemplate(input);
  if (!checked.ok) return checked;

  const { description, amount, categoryId, remindAfterDay } = checked.value;
  const row = { description, category_id: categoryId, default_amount: amount, remind_after_day: remindAfterDay };
  const supabase = await createClient();
  const table = supabase.from("fixed_expenses");
  const { data, error } = await (isNew
    ? table.upsert({ id: input.id, ...row }).select("id")
    : table.update(row).eq("id", input.id).select("id"));
  if (error) {
    console.error("saveTemplate", error.code);
    if (error.code === "23503") {
      return { ok: false, fieldErrors: { categoryId: "Danh mục này không còn nữa, hãy tải lại trang." } };
    }
    return { ok: false, error: TRY_LATER };
  }
  refreshPages();
  return data.length > 0 ? { ok: true } : { ok: true, notice: TEMPLATE_GONE };
}

export async function deleteTemplate(id: string): Promise<FixedResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("fixed_expenses").delete().eq("id", id);
  if (error) {
    console.error("deleteTemplate", error.code);
    return { ok: false, error: "Chưa xoá được. Thử lại sau ít phút." };
  }
  refreshPages();
  return { ok: true };
}

export type ConfirmInput = {
  /** Id của khoản chi sẽ tạo, do form giữ để thử lại không ghi trùng. */
  expenseId: string;
  templateId: string;
  /** Tháng của gợi ý; không đổi theo ngày chi (G7). */
  month: string;
  spentOn: string;
  amount: string;
};

/** Ghi khoản chi từ mẫu (F3.3). Nội dung và danh mục chép từ mẫu tại thời điểm ghi. */
export async function confirmFixedExpense(input: ConfirmInput): Promise<FixedResult> {
  const amount = parseThousands(input.amount);
  if (amount === null) return { ok: false, error: AMOUNT_ERROR };
  if (!isDate(input.spentOn) || !isMonth(input.month)) return { ok: false, error: "Chọn ngày." };

  const supabase = await createClient();
  const template = await supabase
    .from("fixed_expenses")
    .select("description, category_id")
    .eq("id", input.templateId)
    .maybeSingle();
  if (template.error) {
    console.error("confirmFixedExpense", template.error.code);
    return { ok: false, error: TRY_LATER };
  }
  if (!template.data) {
    refreshPages();
    return { ok: true, notice: TEMPLATE_GONE };
  }

  const { error } = await supabase.from("expenses").upsert({
    id: input.expenseId,
    spent_on: input.spentOn,
    amount,
    ...template.data,
    fixed_expense_id: input.templateId,
    fixed_month: `${input.month}-01`,
  });
  if (error && error.code !== "23505") {
    console.error("confirmFixedExpense", error.code);
    return { ok: false, error: TRY_LATER };
  }
  refreshPages();
  return error ? { ok: true, notice: "Khoản này đã ghi rồi." } : { ok: true };
}

export async function skipFixedExpense(templateId: string, month: string): Promise<FixedResult> {
  if (!isMonth(month)) return { ok: false, error: TRY_LATER };
  const supabase = await createClient();
  const { error } = await supabase
    .from("fixed_expense_skips")
    .upsert({ fixed_expense_id: templateId, month: `${month}-01` }, { ignoreDuplicates: true });
  if (error && error.code !== "23503") {
    console.error("skipFixedExpense", error.code);
    return { ok: false, error: TRY_LATER };
  }
  refreshPages();
  return error ? { ok: true, notice: TEMPLATE_GONE } : { ok: true };
}
