import { AuthApiError, AuthRetryableFetchError, AuthUnknownError } from "@supabase/supabase-js";
import { expect, test } from "vitest";
import { isServiceError, signInMessage } from "./errors";

const blocked = new AuthUnknownError("Unexpected token '<'", new Error());

test("F7.1 sai email hoặc mật khẩu thì báo đúng lý do", () => {
  const error = new AuthApiError("Invalid login credentials", 400, "invalid_credentials");
  expect(signInMessage(error)).toBe("Email hoặc mật khẩu không đúng.");
});

test("F7.1 máy chủ chặn hoặc lỗi thì không đổ cho mật khẩu", () => {
  const limited = new AuthApiError("Too many requests", 429, "over_request_rate_limit");
  for (const error of [blocked, limited, new AuthRetryableFetchError("fetch failed", 0)]) {
    expect(signInMessage(error)).not.toContain("mật khẩu");
  }
});

test("F7.1 xin đặt lại mật khẩu: chỉ báo lỗi khi dịch vụ hỏng, không để lộ email có tài khoản", () => {
  expect(isServiceError(blocked)).toBe(true);
  expect(isServiceError(new AuthRetryableFetchError("fetch failed", 0))).toBe(true);
  expect(isServiceError(new AuthApiError("limit", 429, "over_email_send_rate_limit"))).toBe(false);
});
