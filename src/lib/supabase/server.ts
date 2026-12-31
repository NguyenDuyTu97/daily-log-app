import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { supabaseEnv } from "./env";

export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(...supabaseEnv(), {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (items) => {
        try {
          for (const { name, value, options } of items) cookieStore.set(name, value, options);
        } catch {
          // Trang (Server Component) không ghi được cookie; proxy.ts đã làm mới phiên rồi.
        }
      },
    },
  });
}

/** Chưa đăng nhập thì chuyển về trang đăng nhập (F7.3). */
export async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) redirect("/login");
}
