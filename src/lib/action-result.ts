export type ActionResult =
  | { ok: true }
  | { ok: false; message?: string; fieldErrors?: Record<string, string> };

export const OFFLINE: ActionResult = { ok: false, message: "Không kết nối được. Kiểm tra mạng rồi thử lại." };
