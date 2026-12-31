import { afterAll, beforeAll, expect, test } from "vitest";
import { connect } from "../supabase";
import { userA, userB } from "./clients";

const DAYS = ["2001-07-31", "2001-08-01"] as const;
const a = userA.client;

beforeAll(async () => {
  const { data } = await a.from("categories").select("id").eq("name", "Tiền ăn").single();
  const row = (spent_on: string, amount: number) => ({
    id: crypto.randomUUID(),
    spent_on,
    amount,
    description: "Tổng ngày",
    category_id: data?.id,
  });
  const { error } = await a
    .from("expenses")
    .insert([row(DAYS[0], 45_000), row(DAYS[0], 12_500), row(DAYS[1], 1_000_000_000), row(DAYS[1], 1_000_000_000), row(DAYS[1], 1_000_000_000)]);
  if (error) throw error;
});

afterAll(async () => {
  await a.from("expenses").delete().in("spent_on", DAYS);
});

test("F2.1 tổng từng ngày đúng, kể cả khi vượt giới hạn số nguyên 32 bit", async () => {
  const { data } = await a.from("daily_totals").select("spent_on, total").in("spent_on", DAYS).order("spent_on");
  expect(data).toEqual([
    { spent_on: DAYS[0], total: 57_500 },
    { spent_on: DAYS[1], total: 3_000_000_000 },
  ]);
});

test("F7.4 B và người chưa đăng nhập không thấy tổng của A", async () => {
  expect((await userB.client.from("daily_totals").select("total").eq("user_id", userA.id)).data).toEqual([]);
  expect((await connect().from("daily_totals").select("total")).error?.code).toBe("42501");
});
