import { Button } from "@/components/button";
import { signOut } from "@/features/auth/actions";

export default function MorePage() {
  return (
    <>
      <h1 className="text-[22px] font-bold">Thêm</h1>
      <form action={signOut} className="flex flex-col">
        <Button type="submit" variant="secondary" icon="signOut">
          Đăng xuất
        </Button>
      </form>
    </>
  );
}
