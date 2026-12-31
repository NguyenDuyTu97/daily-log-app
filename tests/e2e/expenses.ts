import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { SESSION } from "../../playwright.config";
import { env } from "../env";

/** Dùng lại phiên của auth.setup.ts, không đăng nhập thêm. */
function client() {
  const { accessToken } = JSON.parse(readFileSync(`${SESSION}.token`, "utf8")) as { accessToken: string };
  return createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"), {
    accessToken: async () => accessToken,
  });
}

export async function addExpense(date: string, description: string, amount: number) {
  const supabase = client();
  const { data } = await supabase.from("categories").select("id").eq("name", "Tiền ăn").single();
  const { error } = await supabase
    .from("expenses")
    .insert({ id: randomUUID(), spent_on: date, description, amount, category_id: data?.id });
  if (error) throw new Error(error.message);
}
