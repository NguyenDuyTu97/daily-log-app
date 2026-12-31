import { expect, test } from "vitest";
import { summarize } from "./summarize";

const categories = ["rent", "food", "other"].map((id) => ({ id, name: id, icon: "default" }));
const base = { categories, spent: { rent: 1_000_000, food: 3_200_000 }, budgets: {}, income: null };

test("F6.1 mỗi danh mục có tổng chi và tỷ lệ phần trăm", () => {
  const { total, rows } = summarize({ ...base, spent: { rent: 1_000_000, food: 2_000_000 } });
  expect(total).toBe(3_000_000);
  expect(rows.map(({ spent, share }) => [spent, share])).toEqual([
    [1_000_000, "33,3%"],
    [2_000_000, "66,7%"],
    [0, "0%"],
  ]);
});

test("F6.2 ngân sách 3.000.000đ, chi 3.200.000đ thì vượt 200.000đ", () => {
  const { rows } = summarize({ ...base, budgets: { rent: 3_500_000, food: 3_000_000 } });
  expect(rows[0]).toMatchObject({ status: "Còn lại 2.500.000đ", over: false });
  expect(rows[1]).toMatchObject({ status: "Vượt 200.000đ", over: true });
});

test("F6.2 chi vừa đúng ngân sách thì không tính là vượt", () => {
  const { rows } = summarize({ ...base, budgets: { food: 3_200_000 } });
  expect(rows[1]).toMatchObject({ status: "Còn lại 0đ", over: false });
});

test("F6.3 không có ngân sách thì hiện Chưa đặt, không coi là 0 đồng", () => {
  expect(summarize(base).rows[1]).toMatchObject({ status: "Ngân sách: Chưa đặt", over: false });
});

test("F6.4 số dư bằng thu nhập trừ tổng chi, có thể âm; chưa nhập thu nhập thì không có số dư", () => {
  expect(summarize({ ...base, income: 15_000_000 }).balance).toBe(10_800_000);
  expect(summarize({ ...base, income: 4_000_000 }).balance).toBe(-200_000);
  expect(summarize(base).balance).toBeNull();
});

test("F6.5 không có khoản chi thì không lỗi chia cho 0", () => {
  const { total, rows } = summarize({ ...base, spent: {} });
  expect(total).toBe(0);
  expect(rows.map((row) => row.share)).toEqual(["0%", "0%", "0%"]);
});
