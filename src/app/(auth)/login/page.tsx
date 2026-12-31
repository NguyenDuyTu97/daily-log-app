import { LoginForm } from "@/features/auth/login-form";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error } = await searchParams;

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <h1 className="text-[28px] font-bold">Sổ chi tiêu</h1>
        <p className="text-sm text-muted">Tài khoản do chủ app mời qua email.</p>
      </div>
      <LoginForm
        initialError={
          error === "link" ? "Liên kết đã hết hạn hoặc đã dùng. Bấm “Quên mật khẩu?” để nhận liên kết mới." : undefined
        }
      />
    </>
  );
}
