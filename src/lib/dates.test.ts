import { expect, test } from "vitest";
import { monthOf, shiftMonth, today } from "./dates";

test("F2.2 31/1 lúc 23:30 giờ Việt Nam thuộc tháng 1", () => {
  const day = today(new Date("2027-01-31T23:30:00+07:00"));
  expect(day).toBe("2027-01-31");
  expect(monthOf(day)).toBe("2027-01");
});

test("F2.2 1/2 lúc 00:30 giờ Việt Nam thuộc tháng 2, dù UTC còn là 31/1", () => {
  const day = today(new Date("2027-01-31T17:30:00Z"));
  expect(day).toBe("2027-02-01");
  expect(monthOf(day)).toBe("2027-02");
});

test("F2.2 chuyển tháng trước và sau, qua cả năm mới", () => {
  expect(shiftMonth("2026-12", 1)).toBe("2027-01");
  expect(shiftMonth("2027-01", -1)).toBe("2026-12");
  expect(shiftMonth("2026-06", 1)).toBe("2026-07");
});
