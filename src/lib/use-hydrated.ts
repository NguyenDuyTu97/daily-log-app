import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** true khi React đã chạy trên trình duyệt; trước đó thao tác của người dùng có thể bị bỏ qua. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
