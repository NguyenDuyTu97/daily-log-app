"use client";

import { unstable_rethrow } from "next/navigation";
import { useActionState } from "react";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";
import { OFFLINE, type ActionResult } from "@/lib/action-result";
import { setPassword } from "./actions";

export function SetPasswordForm() {
  const [result, submit, pending] = useActionState<ActionResult | null, FormData>(async (_, form) => {
    try {
      return await setPassword(form);
    } catch (error) {
      unstable_rethrow(error);
      return OFFLINE;
    }
  }, null);

  return (
    <form action={submit} className="flex flex-col gap-3">
      <TextField label="Mật khẩu mới (ít nhất 8 ký tự)" name="password" type="password" autoComplete="new-password" />
      {result?.ok === false && (
        <p role="alert" className="text-sm font-semibold text-danger">
          {result.message}
        </p>
      )}
      <Button type="submit" icon="save" disabled={pending}>
        Lưu
      </Button>
    </form>
  );
}
