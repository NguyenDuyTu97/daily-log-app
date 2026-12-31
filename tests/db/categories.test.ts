import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, expect, test } from "vitest";
import { env, testUser } from "../env";

const connect = () =>
  createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"), {
    auth: { persistSession: false },
  });

const PREFIX = `test ${crypto.randomUUID().slice(0, 8)}`;
let a: SupabaseClient;
let b: SupabaseClient;
let userA: string;
let categoryA: string;

async function signIn(key: "A" | "B") {
  const client = connect();
  const { data, error } = await client.auth.signInWithPassword(testUser(key));
  if (error) throw error;
  return { client, id: data.user.id };
}

beforeAll(async () => {
  const [sessionA, sessionB] = await Promise.all([signIn("A"), signIn("B")]);
  a = sessionA.client;
  b = sessionB.client;
  userA = sessionA.id;
  const { data, error } = await a.from("categories").insert({ name: `${PREFIX} của A` }).select("id").single();
  if (error) throw error;
  categoryA = data.id;
});

afterAll(async () => {
  await Promise.all([a, b].map((client) => client?.from("categories").delete().like("name", `${PREFIX}%`)));
});

test("F4.1 tài khoản mới có sẵn 8 danh mục ban đầu", async () => {
  const { data } = await a.from("categories").select("name").lte("sort_order", 8).order("sort_order");
  expect(data?.map((row) => row.name)).toEqual([
    "Tiền nhà",
    "Tiền ăn",
    "Tiền gửi về",
    "Tiền điện ở nhà",
    "Tiền đăng ký mạng",
    "Tiền quỹ bộ phận",
    "Tiền cho AI agents",
    "Tiền khác (xăng xe, cắt tóc…)",
  ]);
});

test("F4.2 không cho trùng tên, kể cả khác hoa thường hoặc khác cách mã hoá dấu", async () => {
  for (const name of [`${PREFIX} CỦA A`, `${PREFIX} của A`.normalize("NFD"), ` ${PREFIX} của A `]) {
    const { error } = await a.from("categories").insert({ name });
    expect(error?.code, name).toBe("23505");
  }
});

test("F7.4 B không đọc được danh mục của A", async () => {
  const { data, error } = await b.from("categories").select("id").eq("id", categoryA);
  expect(error).toBeNull();
  expect(data).toEqual([]);
});

test("F7.4 B không sửa, xoá được danh mục của A", async () => {
  const updated = await b.from("categories").update({ name: `${PREFIX} bị sửa` }).eq("id", categoryA).select();
  const deleted = await b.from("categories").delete().eq("id", categoryA).select();
  expect(updated.data).toEqual([]);
  expect(deleted.data).toEqual([]);

  const { data } = await a.from("categories").select("name").eq("id", categoryA).single();
  expect(data?.name).toBe(`${PREFIX} của A`);
});

test("F7.4 B không tạo được danh mục trong sổ của A", async () => {
  const { error } = await b.from("categories").insert({ name: `${PREFIX} giả mạo`, user_id: userA });
  expect(error?.code).toBe("42501");
});

test("F7.4 chưa đăng nhập thì không đọc được gì", async () => {
  const { data, error } = await connect().from("categories").select("id");
  expect(data).toBeNull();
  expect(error?.code).toBe("42501");
});
