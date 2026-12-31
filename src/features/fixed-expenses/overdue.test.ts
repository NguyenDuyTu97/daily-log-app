import { expect, test } from "vitest";
import { overdueMessages } from "./overdue";

const item = (description: string, remindAfterDay: number | null) => ({
  id: description,
  description,
  categoryId: "c",
  amount: 3_500_000,
  remindAfterDay,
});

test("F3.7 hạn ngày 10: ngày 10 chưa cảnh báo, từ ngày 11 thì có", () => {
  const pending = [item("Tiền nhà", 10)];
  expect(overdueMessages(pending, "2027-01-10")).toEqual([]);
  expect(overdueMessages(pending, "2027-01-11")).toEqual([
    { id: "Tiền nhà", text: "Tiền nhà tháng 1 chưa ghi (hạn ngày 10)" },
  ]);
  expect(overdueMessages(pending, "2027-01-31")).toHaveLength(1);
});

test("F3.7 để trống ngày thì không cảnh báo; mỗi mẫu quá hạn một dòng", () => {
  const pending = [item("Tiền nhà", 10), item("Quỹ", null), item("Tiền mạng", 20), item("Gửi về", 5)];
  expect(overdueMessages(pending, "2027-01-15").map(({ id }) => id)).toEqual(["Tiền nhà", "Gửi về"]);
});

test("G10 hạn ngày 27 vẫn cảnh báo được trong tháng 2", () => {
  expect(overdueMessages([item("Tiền nhà", 27)], "2027-02-28")).toHaveLength(1);
});
