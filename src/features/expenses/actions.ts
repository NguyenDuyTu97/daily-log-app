"use server";

import { revalidatePath } from "next/cache";
import { isDate } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import { listDay, type Expense } from "./queries";
import { validateExpense, type ExpenseErrors, type ExpenseInput, type ValidExpense } from "./validation";

export type SaveResult =
  | { ok: true; day: Expense[] | null }
  | { ok: false; message?: string; fieldErrors?: ExpenseErrors };

/** gone: khoản đã bị xoá ở nơi khác. */
export type ChangeResult =
  | { ok: true; gone?: boolean }
  | { ok: false; message?: string; fieldErrors?: ExpenseErrors };

const CATEGORY_GONE: ExpenseErrors = { categoryId: "Danh mục này không còn nữa, hãy tải lại trang." };

// Bỏ các trang trình duyệt đang nhớ, nếu không bấm quay lại sẽ thấy tổng cũ (F2.6).
const refreshPages = () => revalidatePath("/", "layout");

const toRow = ({ spentOn, dayPart, description, amount, categoryId }: ValidExpense) => ({
  spent_on: spentOn,
  day_part: dayPart,
  description,
  amount,
  category_id: categoryId,
});

/** Ghi theo id do form giữ, nên gọi lại nhiều lần vẫn chỉ ra một khoản (F1.7, F1.8). */
export async function saveExpense(input: ExpenseInput): Promise<SaveResult> {
  const checked = validateExpense(input);
  if (!checked.ok) return checked;

  const supabase = await createClient();
  const { error } = await supabase.from("expenses").upsert({ id: input.id, ...toRow(checked.value) });
  if (error) {
    console.error("saveExpense", error.code);
    return error.code === "23503" ? { ok: false, fieldErrors: CATEGORY_GONE } : { ok: false };
  }
  refreshPages();
  return { ok: true, day: await listDay(input.spentOn) };
}

export async function updateExpense(input: ExpenseInput): Promise<ChangeResult> {
  const checked = validateExpense(input);
  if (!checked.ok) return checked;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("expenses")
    .update(toRow(checked.value))
    .eq("id", input.id)
    .select("id");
  if (error) {
    console.error("updateExpense", error.code);
    return error.code === "23503" ? { ok: false, fieldErrors: CATEGORY_GONE } : { ok: false };
  }
  refreshPages();
  return { ok: true, gone: data.length === 0 };
}

/** Khoản không còn cũng coi là xong, để thử lại sau khi mất phản hồi không báo lỗi oan. */
export async function deleteExpense(id: string): Promise<ChangeResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("expenses").delete().eq("id", id);
  if (error) {
    console.error("deleteExpense", error.code);
    return { ok: false };
  }
  refreshPages();
  return { ok: true };
}

export async function loadDay(date: string): Promise<Expense[] | null> {
  return isDate(date) ? listDay(date) : null;
}
