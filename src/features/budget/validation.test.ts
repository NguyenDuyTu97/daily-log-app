import { expect, test } from "vitest";
import { copyMissing, validatePlan } from "./validation";

test("F5.1 F5.3 ô trống là chưa đặt, không phải 0 đồng", () => {
  expect(validatePlan({ income: "15.000", budgets: { food: "3.000", other: "  " } })).toEqual({
    ok: true,
    income: 15_000_000,
    budgets: { food: 3_000_000, other: null },
  });
  expect(validatePlan({ income: "", budgets: {} })).toEqual({ ok: true, income: null, budgets: {} });
});

test("F5 có số sai, kể cả 0, thì không hợp lệ", () => {
  expect(validatePlan({ income: "1.25", budgets: {} }).ok).toBe(false);
  expect(validatePlan({ income: "", budgets: { food: "0" } }).ok).toBe(false);
});

test("F5.2 chép tháng trước chỉ điền ô trống, không ghi đè", () => {
  const current = { food: "3.000", rent: "", wifi: " ", other: "" };
  expect(copyMissing(current, { food: 9_000_000, rent: 3_500_000, wifi: 220_500 })).toEqual({
    food: "3.000",
    rent: "3.500",
    wifi: "220,5",
    other: "",
  });
});
