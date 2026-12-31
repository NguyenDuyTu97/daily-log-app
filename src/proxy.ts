import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseEnv } from "@/lib/supabase/env";

const PUBLIC_PATHS = ["/login", "/auth/confirm"];

// Thư viện chỉ gia hạn khi còn 90 giây. Đồng hồ máy chạy app chậm hơn mức đó thì Supabase
// coi phiên đã hết hạn trước khi app kịp gia hạn (lỗi PGRST303).
const REFRESH_BEFORE_MS = 10 * 60 * 1000;

/** Làm mới phiên đăng nhập và chặn trang bên trong khi chưa đăng nhập (F7.3). */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(...supabaseEnv(), {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (items, headers) => {
        for (const { name, value } of items) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of items) response.cookies.set(name, value, options);
        for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
      },
    },
  });

  const { data: current } = await supabase.auth.getSession();
  const expiresAt = current.session?.expires_at;
  if (expiresAt && expiresAt * 1000 - Date.now() < REFRESH_BEFORE_MS) await supabase.auth.refreshSession();

  const { data } = await supabase.auth.getClaims();
  const { pathname } = request.nextUrl;

  if (!data && !PUBLIC_PATHS.includes(pathname)) return redirectTo("/login");
  if (data && pathname === "/login") return redirectTo("/");
  return response;

  function redirectTo(path: string) {
    const redirect = NextResponse.redirect(new URL(path, request.url));
    // Giữ cookie phiên vừa làm mới, nếu không người dùng bị đăng xuất.
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    redirect.headers.set("Cache-Control", "private, no-store");
    return redirect;
  }
}

export const config = {
  // Biểu tượng và thông tin cài app phải tải được khi chưa đăng nhập.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|icons/|icon.svg|apple-icon.png).*)"],
};
