import { afterAll, beforeAll, expect, test } from "vitest";
import { connect } from "../supabase";
import { userA, userB } from "./clients";

const a = userA.client;
const b = userB.client;
// Năm 2001 chỉ dùng cho test, nên dọn được mà không đụng khoản nhập thử bằng tay.
const DAY = "2001-06-15";
let categoryA: string;
let categoryB: string;

const expense = (patch: object = {}) => ({
  id: crypto.randomUUID(),
  spent_on: DAY,
  description: "Bún bò",
  amount: 45_000,
  category_id: categoryA,
  ...patch,
});

beforeAll(async () => {
  [categoryA, categoryB] = await Promise.all(
    [a, b].map(async (client) => {
      const { data, error } = await client.from("categories").select("id").eq("name", "Tiền ăn").single();
      if (error) throw error;
      return data.id as string;
    }),
  ) as [string, string];
});

afterAll(async () => {
  await Promise.all([a, b].map((client) => client.from("expenses").delete().eq("spent_on", DAY)));
});

test("F1.6 database từ chối số tiền ngoài giới hạn", async () => {
  for (const amount of [0, -1, 1_000_000_001]) {
    const { error } = await a.from("expenses").insert(expense({ amount }));
    expect(error?.code, String(amount)).toBe("23514");
  }
});

test("F1.7 F1.8 ghi lại cùng id thì vẫn là một khoản, giữ nội dung mới nhất", async () => {
  const row = expense();
  expect((await a.from("expenses").upsert(row)).error).toBeNull();
  expect((await a.from("expenses").upsert({ ...row, amount: 50_000 })).error).toBeNull();
  const { data } = await a.from("expenses").select("amount").eq("id", row.id);
  expect(data).toEqual([{ amount: 50_000 }]);
});

test("F4.3 không xoá được danh mục đang có khoản chi", async () => {
  await a.from("expenses").insert(expense());
  const { error } = await a.from("categories").delete().eq("id", categoryA);
  expect(error?.code).toBe("23503");
});

test("F7.4 B không đọc, sửa, xoá, ghi đè được khoản chi của A", async () => {
  const row = expense({ description: "Của A" });
  await a.from("expenses").insert(row);

  expect((await b.from("expenses").select("id").eq("id", row.id)).data).toEqual([]);
  expect((await b.from("expenses").update({ amount: 1 }).eq("id", row.id).select()).data).toEqual([]);
  expect((await b.from("expenses").delete().eq("id", row.id).select()).data).toEqual([]);
  expect((await b.from("expenses").upsert({ ...row, amount: 1, category_id: categoryB })).error?.code).toBe("42501");
  expect((await b.from("expenses").insert(expense({ user_id: userA.id }))).error?.code).toBe("42501");
  expect((await connect().from("expenses").select("id")).error?.code).toBe("42501");

  const { data } = await a.from("expenses").select("amount").eq("id", row.id).single();
  expect(data?.amount).toBe(45_000);
});

test("F7.5 A không tạo được khoản chi trỏ tới danh mục của B", async () => {
  const { error } = await a.from("expenses").insert(expense({ category_id: categoryB }));
  expect(error?.code).toBe("23503");
});
