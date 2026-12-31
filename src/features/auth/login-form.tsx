"use client";

import { unstable_rethrow } from "next/navigation";
import { useActionState, useState } from "react";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";
import { OFFLINE, type ActionResult } from "@/lib/action-result";
import { requestPasswordReset, signIn } from "./actions";

export function LoginForm({ initialError }: { initialError?: string }) {
  const [email, setEmail] = useState("");
  const [resetting, setResetting] = useState(false);
  const [result, submit, pending] = useActionState<ActionResult | null, FormData | null>(
    async (_, form) => {
      if (!form) return null;
      try {
        return await (resetting ? requestPasswordReset(form) : signIn(form));
      } catch (error) {
        unstable_rethrow(error);
        return OFFLINE;
      }
    },
    initialError ? { ok: false, message: initialError } : null,
  );

  return (
    <form action={submit} noValidate className="flex flex-col gap-3">
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="ban@example.com"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      {!resetting && <TextField label="Mật khẩu" name="password" type="password" autoComplete="current-password" />}
      {result?.ok === false && (
        <p role="alert" className="text-sm font-semibold text-danger">
          {result.message}
        </p>
      )}
      {result?.ok && (
        <p role="status" className="text-sm font-semibold text-primary">
          Nếu email đã được mời, liên kết đặt lại đã được gửi.
        </p>
      )}
      <Button type="submit" icon={resetting ? "mail" : "signIn"} disabled={pending}>
        {resetting ? "Gửi liên kết đặt lại" : "Đăng nhập"}
      </Button>
      <Button
        variant="plain"
        icon={resetting ? "back" : "key"}
        disabled={pending}
        formAction={() => {
          setResetting(!resetting);
          submit(null);
        }}
        type="submit"
      >
        {resetting ? "Quay lại đăng nhập" : "Quên mật khẩu?"}
      </Button>
    </form>
  );
}
