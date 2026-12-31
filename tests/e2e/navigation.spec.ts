import { expect, test } from "@playwright/test";
import { formatMonth, monthOf, today } from "../../src/lib/dates";

test("Quy tắc chung: chuyển được qua 4 màn ở bề ngang 360px, không cuộn ngang", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Chính" });

  for (const [label, heading] of [
    ["Tháng", formatMonth(monthOf(today()))],
    ["Tổng kết", formatMonth(monthOf(today()))],
    ["Thêm", "Thêm"],
    ["Nhập", "Ghi khoản chi"],
  ] as const) {
    await nav.getByRole("link", { name: label, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: heading, exact: true })).toBeVisible();
    await expect(nav.locator('[aria-current="page"]')).toHaveText(label);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  }
});
