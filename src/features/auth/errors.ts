import { AuthUnknownError, isAuthRetryableFetchError, type AuthError } from "@supabase/supabase-js";

/** Mất mạng, hoặc máy chủ trả về thứ không đọc được (ví dụ trang chặn của Cloudflare). */
export const isServiceError = (error: AuthError) =>
  isAuthRetryableFetchError(error) || error instanceof AuthUnknownError;

export function signInMessage(error: AuthError): string {
  if (error.code === "invalid_credentials") return "Email hoặc mật khẩu không đúng.";
  if (error.status === 429) return "Thử quá nhiều lần. Chờ vài phút rồi thử lại.";
  return "Chưa đăng nhập được. Chờ vài phút rồi thử lại.";
}
