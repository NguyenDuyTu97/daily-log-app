import { describe, expect, test } from "vitest";
import { validateExpense, type ExpenseInput } from "./validation";

const valid: ExpenseInput = {
  id: "0b9d2c1e-7f5a-4c3b-9a55-1f2e3d4c5b6a",
  spentOn: "2026-12-29",
  dayPart: null,
  description: "  Bún bò ",
  amount: "45",
  categoryId: "6f1c1b0a-2d3e-4f5a-8b6c-7d8e9f0a1b2c",
};
const errorsOf = (patch: Partial<ExpenseInput>) => {
  const result = validateExpense({ ...valid, ...patch });
  return result.ok ? {} : result.fieldErrors;
};

describe("F1.1 trường bắt buộc", () => {
  test("F1.1 đủ ngày, nội dung, số tiền, danh mục thì hợp lệ dù không chọn buổi", () => {
    expect(validateExpense(valid)).toMatchObject({ ok: true, value: { description: "Bún bò", amount: 45_000 } });
  });

  test.each([
    ["spentOn", ""],
    ["spentOn", "2026-02-30"],
    ["description", "   "],
    ["amount", ""],
    ["categoryId", null],
  ] as const)("F1.1 thiếu hoặc sai %s (%j) thì báo lỗi tại ô đó", (field, value) => {
    expect(Object.keys(errorsOf({ [field]: value }))).toEqual([field]);
  });
});

test("G9 nội dung tối đa 200 ký tự", () => {
  expect(errorsOf({ description: "a".repeat(200) })).toEqual({});
  expect(errorsOf({ description: "a".repeat(201) })).toHaveProperty("description");
});
