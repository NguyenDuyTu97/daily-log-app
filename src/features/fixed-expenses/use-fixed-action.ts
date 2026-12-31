import { useState } from "react";
import type { FixedResult } from "./actions";

/** Chạy một Server Action: khoá nút trong lúc chờ, mất mạng thì trả về lỗi thay vì làm hỏng trang. */
export function useFixedAction() {
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<FixedResult>): Promise<FixedResult> {
    setBusy(true);
    const result = await action().catch(
      (): FixedResult => ({ ok: false, error: "Chưa lưu được. Kiểm tra mạng rồi thử lại." }),
    );
    setBusy(false);
    return result;
  }

  return { busy, run };
}
