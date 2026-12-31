import { afterAll, beforeAll, expect, test } from "vitest";
import { connect } from "../supabase";
import { userA, userB } from "./clients";

const a = userA.client;
const DAYS = ["2001-08-31", "2001-09-01", "2001-09-30"];
let food: string;
let rent: string;

beforeAll(async () => {
  const { data } = await a.from("categories").select("id, name").in("name", ["Tiền ăn", "Tiền nhà"]);
  food = data?.find((row) => row.name === "Tiền ăn")?.id;
  rent = data?.find((row) => row.name === "Tiền nhà")?.id;
  const row = (spent_on: string, category_id: string, amount: number) => ({
    id: crypto.randomUUID(),
    spent_on,
    category_id,
    amount,
    description: "Tổng tháng",
  });
  const { error } = await a.from("expenses").insert([
    row("2001-08-31", food, 1_000),
    row("2001-09-01", food, 45_000),
    row("2001-09-30", food, 12_500),
    row("2001-09-30", rent, 3_500_000),
  ]);
  if (error) throw error;
});

afterAll(async () => {
  await a.from("expenses").delete().in("spent_on", DAYS);
});

test("F6.1 tổng theo danh mục đúng từng tháng, cộng lại bằng tổng tháng ở F2", async () => {
  const [byCategory, byDay] = await Promise.all([
    a.from("monthly_category_totals").select("category_id, total").eq("month", "2001-09-01").order("total"),
    a.from("daily_totals").select("total").gte("spent_on", "2001-09-01").lt("spent_on", "2001-10-01"),
  ]);
  expect(byCategory.data).toEqual([
    { category_id: food, total: 57_500 },
    { category_id: rent, total: 3_500_000 },
  ]);
  const sum = (rows: { total: number }[] | null) => rows?.reduce((total, row) => total + row.total, 0);
  expect(sum(byDay.data)).toBe(sum(byCategory.data));
});

test("F7.4 B và người chưa đăng nhập không thấy tổng theo danh mục của A", async () => {
  const seenByB = await userB.client.from("monthly_category_totals").select("total").eq("user_id", userA.id);
  expect(seenByB.data).toEqual([]);
  expect((await connect().from("monthly_category_totals").select("total")).error?.code).toBe("42501");
});
