import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SESSION } from "../../playwright.config";
import { env } from "../env";

/** Chỉ xoá thứ do test tạo: khoản chi, ngân sách, thu nhập trước năm 2002; mẫu cố định và danh mục bắt đầu bằng "E2E ". */
export async function removeTestData(supabase: SupabaseClient = client()) {
  for (const { error } of [
    await supabase.from("expenses").delete().lt("spent_on", "2002-01-01"),
    await supabase.from("budgets").delete().lt("month", "2002-01-01"),
    await supabase.from("incomes").delete().lt("month", "2002-01-01"),
    await supabase.from("fixed_expenses").delete().like("description", "E2E %"),
    await supabase.from("categories").delete().like("name", "E2E %"),
  ]) {
    if (error) throw new Error(error.message);
  }
}

/** Dùng lại phiên của auth.setup.ts, không đăng nhập thêm. */
function client() {
  const { accessToken } = JSON.parse(readFileSync(`${SESSION}.token`, "utf8")) as { accessToken: string };
  return createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"), {
    accessToken: async () => accessToken,
  });
}

export async function addExpense(date: string, description: string, amount: number, category = "Tiền ăn") {
  const supabase = client();
  const { data } = await supabase.from("categories").select("id").eq("name", category).single();
  const { error } = await supabase
    .from("expenses")
    .insert({ id: randomUUID(), spent_on: date, description, amount, category_id: data?.id });
  if (error) throw new Error(error.message);
}
