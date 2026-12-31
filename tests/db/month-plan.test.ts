import { afterAll, beforeAll, beforeEach, expect, test } from "vitest";
import { connect } from "../supabase";
import { userA, userB } from "./clients";

const MONTH = "2001-06-01";
const a = userA.client;
const b = userB.client;
let food: string;
let rent: string;
let foodOfB: string;

type Item = { category_id: string; amount: number | null };
const save = (client: typeof a, income: number | null, budgets: Item[], month = MONTH) =>
  client.rpc("save_month_plan", { p_month: month, p_income: income, p_budgets: budgets });

async function planOfA() {
  const [incomes, budgets] = await Promise.all([
    a.from("incomes").select("amount").eq("month", MONTH),
    a.from("budgets").select("category_id, amount").eq("month", MONTH).order("amount"),
  ]);
  return { income: incomes.data?.[0]?.amount ?? null, budgets: budgets.data };
}

const clean = () =>
  Promise.all([a, b].flatMap((client) => ["budgets", "incomes"].map((t) => client.from(t).delete().eq("month", MONTH))));

beforeAll(async () => {
  const id = async (client: typeof a, name: string) => {
    const { data, error } = await client.from("categories").select("id").eq("name", name).single();
    if (error) throw error;
    return data.id as string;
  };
  [food, rent, foodOfB] = await Promise.all([id(a, "Tiền ăn"), id(a, "Tiền nhà"), id(b, "Tiền ăn")]);
});
beforeEach(clean);
afterAll(clean);

test("F5.1 F5.3 lưu, sửa và xoá được; danh mục không gửi lên thì giữ nguyên", async () => {
  expect((await save(a, 15_000_000, [{ category_id: food, amount: 3_000_000 }, { category_id: rent, amount: 3_500_000 }])).error).toBeNull();
  expect((await save(a, 16_000_000, [{ category_id: food, amount: 3_200_000 }])).error).toBeNull();
  expect(await planOfA()).toEqual({
    income: 16_000_000,
    budgets: [{ category_id: food, amount: 3_200_000 }, { category_id: rent, amount: 3_500_000 }],
  });

  expect((await save(a, null, [{ category_id: food, amount: null }])).error).toBeNull();
  expect(await planOfA()).toEqual({ income: null, budgets: [{ category_id: rent, amount: 3_500_000 }] });
});

test("F5 có một số sai thì không lưu gì cả", async () => {
  await save(a, 15_000_000, []);
  const { error } = await save(a, 1, [{ category_id: food, amount: 3_000_000 }, { category_id: rent, amount: 0 }]);
  expect(error?.code).toBe("23514");
  expect(await planOfA()).toEqual({ income: 15_000_000, budgets: [] });
});

test("F5 tháng phải là ngày 1", async () => {
  expect((await save(a, 1_000, [], "2001-06-02")).error?.code).toBe("23514");
});

test("F4.3 không xoá được danh mục đang có ngân sách", async () => {
  await save(a, null, [{ category_id: food, amount: 3_000_000 }]);
  expect((await a.from("categories").delete().eq("id", food)).error?.code).toBe("23503");
});

test("F7.4 B không đọc, sửa, xoá được thu nhập và ngân sách của A", async () => {
  await save(a, 15_000_000, [{ category_id: food, amount: 3_000_000 }]);
  for (const table of ["budgets", "incomes"]) {
    expect((await b.from(table).select("amount").eq("user_id", userA.id)).data).toEqual([]);
    expect((await b.from(table).update({ amount: 1 }).eq("user_id", userA.id).select()).data).toEqual([]);
    expect((await b.from(table).delete().eq("user_id", userA.id).select()).data).toEqual([]);
    expect((await connect().from(table).select("amount")).error?.code).toBe("42501");
  }
  await save(b, 1_000, [{ category_id: foodOfB, amount: null }]);
  expect((await b.from("incomes").insert({ month: "2001-07-01", amount: 1, user_id: userA.id })).error?.code).toBe("42501");
  expect((await connect().rpc("save_month_plan", { p_month: MONTH, p_income: 1, p_budgets: [] })).error?.code).toBe("42501");
  expect(await planOfA()).toEqual({ income: 15_000_000, budgets: [{ category_id: food, amount: 3_000_000 }] });
});

test("F7.5 B không đặt được ngân sách cho danh mục của A, dù A đã đặt hay chưa", async () => {
  expect((await save(b, null, [{ category_id: food, amount: 1_000 }])).error?.code).toBe("23503");
  await save(a, null, [{ category_id: food, amount: 3_000_000 }]);
  expect((await save(b, null, [{ category_id: food, amount: 1_000 }])).error?.code).toBe("42501");
});
