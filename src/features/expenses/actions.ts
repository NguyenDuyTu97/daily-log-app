"use server";

import { isDate } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import { listDay, type Expense } from "./queries";
import { validateExpense, type ExpenseErrors, type ExpenseInput } from "./validation";

export type SaveResult =
  | { ok: true; day: Expense[] | null }
  | { ok: false; message?: string; fieldErrors?: ExpenseErrors };

/** Ghi theo id do form giữ, nên gọi lại nhiều lần vẫn chỉ ra một khoản (F1.7, F1.8). */
export async function saveExpense(input: ExpenseInput): Promise<SaveResult> {
  const checked = validateExpense(input);
  if (!checked.ok) return checked;

  const { id, spentOn, dayPart, description, amount, categoryId } = checked.value;
  const supabase = await createClient();
  const { error } = await supabase.from("expenses").upsert({
    id,
    spent_on: spentOn,
    day_part: dayPart,
    description,
    amount,
    category_id: categoryId,
  });
  if (error) {
    console.error("saveExpense", error.code);
    if (error.code === "23503") {
      return { ok: false, fieldErrors: { categoryId: "Danh mục này không còn nữa, hãy tải lại trang." } };
    }
    return { ok: false };
  }
  return { ok: true, day: await listDay(spentOn) };
}

export async function loadDay(date: string): Promise<Expense[] | null> {
  return isDate(date) ? listDay(date) : null;
}
