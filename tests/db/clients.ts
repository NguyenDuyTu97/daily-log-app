import { connectAs } from "../supabase";

// Các file test dùng chung hai phiên này, vì đăng nhập dồn dập sẽ bị Supabase chặn.
export const [userA, userB] = await Promise.all([connectAs("A"), connectAs("B")]);
