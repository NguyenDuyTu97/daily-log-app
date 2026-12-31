import { afterAll, beforeAll, beforeEach, expect, test } from "vitest";
import { connect } from "../supabase";
import { userA, userB } from "./clients";

const a = userA.client;
const b = userB.client;
const JAN = "2001-01-01";
const FEB = "2001-02-01";
let category: string;
let categoryB: string;
let rent: string;

const template = (patch: object = {}) => ({
  id: crypto.randomUUID(),
  description: "test tiền nhà",
  category_id: category,
  default_amount: 3_500_000,
  remind_after_day: 10,
  ...patch,
});
const record = (month: string, spent_on: string, patch: object = {}) => ({
  id: crypto.randomUUID(),
  spent_on,
  description: "test tiền nhà",
  category_id: category,
  amount: 3_500_000,
  fixed_expense_id: rent,
  fixed_month: month,
  ...patch,
});

async function pending(month: string, client = a) {
  const { data, error } = await client.rpc("pending_fixed_expenses", { p_month: month });
  if (error) throw error;
  return (data as { id: string; amount: number }[]).filter(({ id }) => id === rent).map(({ amount }) => amount);
}

async function clean() {
  await a.from("expenses").delete().eq("description", "test tiền nhà").lt("spent_on", "2002-01-01");
  await a.from("fixed_expenses").delete().eq("description", "test tiền nhà");
}

beforeAll(async () => {
  [category, categoryB] = (await Promise.all(
    [a, b].map(async (client) => (await client.from("categories").select("id").eq("name", "Tiền nhà").single()).data?.id),
  )) as [string, string];
});
beforeEach(async () => {
  await clean();
  const row = template();
  rent = row.id;
  const { error } = await a.from("fixed_expenses").insert(row);
  if (error) throw error;
});
afterAll(clean);

test("F3.2 số gợi ý lấy từ lần ghi gần nhất, chưa ghi lần nào thì lấy mặc định", async () => {
  expect(await pending(JAN)).toEqual([3_500_000]);
  await a.from("expenses").insert(record(JAN, "2001-01-05", { amount: 3_700_000 }));
  expect(await pending(FEB)).toEqual([3_700_000]);
});

test("F3.4 mỗi mẫu ghi một lần mỗi tháng; xoá khoản đã ghi thì mẫu hiện lại", async () => {
  const row = record(JAN, "2001-01-05");
  expect((await a.from("expenses").insert(row)).error).toBeNull();
  expect(await pending(JAN)).toEqual([]);
  expect((await a.from("expenses").insert(record(JAN, "2001-01-20"))).error?.code).toBe("23505");
  await a.from("expenses").delete().eq("id", row.id);
  expect(await pending(JAN)).toEqual([3_500_000]);
});

test("F3.4 G7 trả trễ sang 2/2 vẫn tính là đã ghi cho tháng 1, tháng 2 vẫn gợi ý", async () => {
  await a.from("expenses").insert(record(JAN, "2001-02-02"));
  expect(await pending(JAN)).toEqual([]);
  expect(await pending(FEB)).toEqual([3_500_000]);
});

test("F3.5 bỏ qua tháng này thì tháng sau vẫn gợi ý", async () => {
  expect((await a.from("fixed_expense_skips").insert({ fixed_expense_id: rent, month: JAN })).error).toBeNull();
  expect(await pending(JAN)).toEqual([]);
  expect(await pending(FEB)).toEqual([3_500_000]);
});

test("F3.6 sửa hoặc xoá mẫu không làm đổi khoản đã ghi", async () => {
  const row = record(JAN, "2001-01-05");
  await a.from("expenses").insert(row);
  await a.from("fixed_expense_skips").insert({ fixed_expense_id: rent, month: FEB });
  await a.from("fixed_expenses").update({ default_amount: 1 }).eq("id", rent);
  expect((await a.from("fixed_expenses").delete().eq("id", rent)).error).toBeNull();
  const { data } = await a.from("expenses").select("description, amount, fixed_expense_id").eq("id", row.id);
  expect(data).toEqual([{ description: "test tiền nhà", amount: 3_500_000, fixed_expense_id: null }]);
});

test("G10 ngày cảnh báo từ 1 đến 27 hoặc để trống", async () => {
  for (const [day, code] of [[0, "23514"], [28, "23514"], [27, undefined], [null, undefined]] as const) {
    const { error } = await a.from("fixed_expenses").insert(template({ remind_after_day: day }));
    expect(error?.code, String(day)).toBe(code);
  }
});

test("F4.3 không xoá được danh mục đang có mẫu cố định", async () => {
  expect((await a.from("categories").delete().eq("id", category)).error?.code).toBe("23503");
});

test("F7.4 B không đọc, sửa, xoá được mẫu và phần bỏ qua của A", async () => {
  await a.from("fixed_expense_skips").insert({ fixed_expense_id: rent, month: FEB });
  expect(await pending(JAN, b)).toEqual([]);
  expect((await b.from("fixed_expenses").select("id").eq("id", rent)).data).toEqual([]);
  expect((await b.from("fixed_expenses").update({ default_amount: 1 }).eq("id", rent).select()).data).toEqual([]);
  expect((await b.from("fixed_expenses").delete().eq("id", rent).select()).data).toEqual([]);
  expect((await b.from("fixed_expense_skips").delete().eq("fixed_expense_id", rent).select()).data).toEqual([]);
  expect((await b.from("fixed_expenses").insert(template({ user_id: userA.id }))).error?.code).toBe("42501");

  const anon = connect();
  expect((await anon.from("fixed_expenses").select("id")).error?.code).toBe("42501");
  expect((await anon.from("fixed_expense_skips").select("month")).error?.code).toBe("42501");
  expect((await anon.rpc("pending_fixed_expenses", { p_month: JAN })).error?.code).toBe("42501");
  expect(await pending(JAN)).toEqual([3_500_000]);
  expect(await pending(FEB)).toEqual([]);
});

test("F7.5 B không trỏ được tới mẫu của A, A không tạo được mẫu với danh mục của B", async () => {
  expect((await b.from("expenses").insert(record(JAN, "2001-01-05", { category_id: categoryB }))).error?.code).toBe("23503");
  expect((await b.from("fixed_expense_skips").insert({ fixed_expense_id: rent, month: JAN })).error?.code).toBe("23503");
  expect((await a.from("fixed_expenses").insert(template({ category_id: categoryB }))).error?.code).toBe("23503");
});
