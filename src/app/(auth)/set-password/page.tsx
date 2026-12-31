import { SetPasswordForm } from "@/features/auth/set-password-form";
import { requireUser } from "@/lib/supabase/server";

export default async function SetPasswordPage() {
  await requireUser();

  return (
    <>
      <h1 className="text-[28px] font-bold">Đặt mật khẩu mới</h1>
      <SetPasswordForm />
    </>
  );
}
