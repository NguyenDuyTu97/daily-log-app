"use server";

import type { AuthError } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { OFFLINE, type ActionResult } from "@/lib/action-result";
import { createClient } from "@/lib/supabase/server";
import { isServiceError, signInMessage } from "./errors";

const text = (form: FormData, name: string) => String(form.get(name) ?? "");

// Chỉ ghi mã lỗi, không ghi email.
const logError = (action: string, error: AuthError) => console.error(action, error.code ?? error.name);

export async function signIn(form: FormData): Promise<ActionResult> {
  const email = text(form, "email").trim();
  const password = text(form, "password");
  if (!email || !password) return { ok: false, message: "Nhập đủ thông tin." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    logError("signIn", error);
    return { ok: false, message: signInMessage(error) };
  }
  redirect("/");
}

export async function requestPasswordReset(form: FormData): Promise<ActionResult> {
  const email = text(form, "email").trim();
  if (!email) return { ok: false, message: "Nhập đủ thông tin." };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  if (error) {
    logError("requestPasswordReset", error);
    if (isServiceError(error)) return OFFLINE;
  }
  // Lỗi khác vẫn trả lời như nhau để người ngoài không dò được email nào có tài khoản.
  return { ok: true };
}

export async function setPassword(form: FormData): Promise<ActionResult> {
  const password = text(form, "password");
  if (password.length < 8) return { ok: false, message: "Mật khẩu cần ít nhất 8 ký tự." };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    logError("setPassword", error);
    if (isServiceError(error)) return OFFLINE;
    if (error.code === "same_password") return { ok: false, message: "Mật khẩu mới phải khác mật khẩu cũ." };
    if (error.code === "weak_password") return { ok: false, message: "Mật khẩu này dễ đoán, hãy chọn mật khẩu khác." };
    return { ok: false, message: "Chưa đổi được mật khẩu. Hãy xin liên kết mới rồi thử lại." };
  }
  redirect("/");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
