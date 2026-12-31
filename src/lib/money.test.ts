import { describe, expect, test } from "vitest";
import { formatMoney, keepAmountChars, parseThousands, toThousandsInput } from "./money";

describe("F1.5 gõ theo nghìn đồng", () => {
  test.each([
    ["45", 45_000, "45.000đ"],
    ["1.250", 1_250_000, "1.250.000đ"],
    ["12,5", 12_500, "12.500đ"],
  ])("F1.5 gõ %s thì lưu %d và hiện %s", (input, amount, shown) => {
    expect(parseThousands(input)).toBe(amount);
    expect(formatMoney(amount)).toBe(shown);
  });

  test("F1.5 phần lẻ tối đa 3 chữ số, tính đúng đến từng đồng", () => {
    expect(parseThousands("12,345")).toBe(12_345);
    expect(parseThousands("0,001")).toBe(1);
    expect(parseThousands("1.250,05")).toBe(1_250_050);
  });
});

describe("F1.6 số tiền không hợp lệ", () => {
  test.each(["", "   ", "0", "0,000", "-5", "abc", "45k", "1.25", "12,3456", "1250.000", "45,", ",5", "1,2,3"])(
    "F1.6 từ chối %j",
    (input) => {
      expect(parseThousands(input)).toBeNull();
    },
  );

  test("F1.6 nhận đúng 1.000.000.000đ, từ chối lớn hơn", () => {
    expect(parseThousands("1.000.000")).toBe(1_000_000_000);
    expect(parseThousands("1.000.000,001")).toBeNull();
    expect(parseThousands("9".repeat(30))).toBeNull();
  });
});

test("Quy tắc chung: ô tiền chỉ nhận chữ số, dấu chấm và dấu phẩy", () => {
  expect(keepAmountChars("1.2a5-0,5k đ")).toBe("1.250,5");
});

test("F2.3 mở khoản đã lưu để sửa thì ô tiền giữ đúng số cũ", () => {
  expect([45_000, 1_250_000, 12_500, 1].map(toThousandsInput)).toEqual(["45", "1.250", "12,5", "0,001"]);
  for (const amount of [1, 10, 999, 1_000, 10_050, 123_456_789, 1_000_000_000]) {
    expect(parseThousands(toThousandsInput(amount))).toBe(amount);
  }
});
