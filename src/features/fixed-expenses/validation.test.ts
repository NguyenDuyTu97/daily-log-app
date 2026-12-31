import { expect, test } from "vitest";
import { validateTemplate, type TemplateInput } from "./validation";

const valid: TemplateInput = { id: "1", description: " Tiền nhà ", amount: "3.500", categoryId: "c", remindAfterDay: "10" };
const errorsOf = (patch: Partial<TemplateInput>) => {
  const result = validateTemplate({ ...valid, ...patch });
  return result.ok ? [] : Object.keys(result.fieldErrors);
};

test("F3.1 mẫu cần nội dung, danh mục, số tiền; ngày cảnh báo để trống được", () => {
  expect(validateTemplate(valid)).toMatchObject({
    ok: true,
    value: { description: "Tiền nhà", amount: 3_500_000, remindAfterDay: 10 },
  });
  expect(validateTemplate({ ...valid, remindAfterDay: "" })).toMatchObject({ value: { remindAfterDay: null } });
  expect(errorsOf({ description: " " })).toEqual(["description"]);
  expect(errorsOf({ amount: "0" })).toEqual(["amount"]);
  expect(errorsOf({ categoryId: null })).toEqual(["categoryId"]);
});

test("G10 ngày cảnh báo từ 1 đến 27", () => {
  expect(errorsOf({ remindAfterDay: "1" })).toEqual([]);
  expect(errorsOf({ remindAfterDay: "27" })).toEqual([]);
  for (const day of ["0", "28", "abc", "1.5"]) expect(errorsOf({ remindAfterDay: day }), day).toEqual(["remindAfterDay"]);
});
