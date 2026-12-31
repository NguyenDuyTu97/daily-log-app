import { expect, test, type Page } from "@playwright/test";
import { addExpense } from "./data";

const row = (page: Page, name: string) => page.getByRole("main").getByRole("listitem").filter({ hasText: name });
const figure = (page: Page, label: string) =>
  page.getByRole("term").filter({ hasText: label }).locator("xpath=following-sibling::dd");

test("F6.1 F6.2 F6.3 F6.4 tổng kết khớp màn tháng, so với ngân sách và thu nhập", async ({ page }) => {
  await addExpense("2000-04-10", "Ăn cả tháng", 3_200_000);
  await addExpense("2000-04-20", "Tiền phòng", 800_000, "Tiền nhà");

  await page.goto("/summary?m=2000-04");
  await expect(figure(page, "Tổng chi")).toHaveText("4.000.000đ");
  await expect(figure(page, "Thu nhập")).toHaveText("Chưa nhập thu nhập");
  await expect(figure(page, "Số dư")).toHaveCount(0);
  await expect(row(page, "Tiền ăn")).toContainText("80% tổng chi");
  await expect(row(page, "Tiền ăn")).toContainText("Chưa đặt");
  await expect(row(page, "Tiền gửi về")).toContainText("0đ");
  await expect(page.getByRole("main").getByRole("textbox")).toHaveCount(0);

  await page.goto("/budget?m=2000-04");
  await page.getByLabel("Tổng thu nhập (nghìn đồng)").fill("3.500");
  await page.getByLabel("Tiền ăn").fill("3.000");
  await page.getByLabel("Tiền nhà").fill("1.000");
  await page.getByRole("button", { name: "Lưu" }).click();
  await expect(page.getByText("Đã lưu.")).toBeVisible();

  await page.goto("/summary?m=2000-04");
  await expect(row(page, "Tiền ăn")).toContainText("Vượt 200.000đ");
  await expect(row(page, "Tiền nhà")).toContainText("Còn lại 200.000đ");
  await expect(figure(page, "Số dư")).toHaveText("−500.000đ");

  await page.goto("/month?m=2000-04");
  await expect(page.getByTestId("month-total")).toHaveText("4.000.000đ");
});

test("F6.5 tháng không có khoản chi thì hiện trạng thái rỗng, chuyển tháng được", async ({ page }) => {
  await page.goto("/summary?m=2001-12");
  await expect(page.getByText("Tháng này chưa có khoản chi để tổng kết.")).toBeVisible();
  await page.getByRole("link", { name: "Tháng sau" }).click();
  await expect(page.getByRole("heading", { name: "Tháng 1/2002" })).toBeVisible();
});
