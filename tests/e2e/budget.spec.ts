import { expect, test, type Page } from "@playwright/test";

const income = (page: Page) => page.getByLabel("Tổng thu nhập (nghìn đồng)");
const food = (page: Page) => page.getByLabel("Tiền ăn");
const rent = (page: Page) => page.getByLabel("Tiền nhà");
const save = (page: Page) => page.getByRole("button", { name: "Lưu" });

test("F5.1 F5.3 đặt, sửa, xoá ngân sách và thu nhập theo từng tháng", async ({ page }) => {
  await page.goto("/more");
  await page.getByRole("link", { name: /Thu nhập và ngân sách/ }).click();
  await expect(income(page)).toBeVisible();

  await page.goto("/budget?m=2001-03");
  await income(page).fill("15.000");
  await expect(page.getByText("= 15.000.000đ")).toBeVisible();
  await food(page).fill("3.000");
  await rent(page).fill("3.500");
  await save(page).click();
  await expect(page.getByText("Đã lưu.")).toBeVisible();

  await page.reload();
  await expect(income(page)).toHaveValue("15.000");
  await expect(food(page)).toHaveValue("3.000");
  await expect(page.getByLabel("Tiền gửi về")).toHaveValue("");

  await income(page).fill("16.000,5");
  await food(page).fill("");
  await save(page).click();
  await expect(page.getByText("Đã lưu.")).toBeVisible();
  await page.reload();
  await expect(income(page)).toHaveValue("16.000,5");
  await expect(food(page)).toHaveValue("");
  await expect(rent(page)).toHaveValue("3.500");

  await page.getByRole("link", { name: "Tháng trước" }).click();
  await expect(page.getByRole("heading", { name: "Tháng 2/2001" })).toBeVisible();
  await expect(income(page)).toHaveValue("");
});

test("F5.2 chép tháng trước chỉ điền ô trống, bấm Lưu mới ghi", async ({ page }) => {
  await page.goto("/budget?m=2001-07");
  await page.getByRole("button", { name: "Chép ngân sách tháng trước" }).click();
  await expect(page.getByText("Tháng trước chưa đặt ngân sách.")).toBeVisible();
  await income(page).fill("15.000");
  await food(page).fill("3.000");
  await rent(page).fill("3.500");
  await save(page).click();
  await expect(page.getByText("Đã lưu.")).toBeVisible();

  await page.getByRole("link", { name: "Tháng sau" }).click();
  await expect(page.getByRole("heading", { name: "Tháng 8/2001" })).toBeVisible();
  await expect(food(page)).toHaveValue("");
  await food(page).fill("2.000");
  await page.getByRole("button", { name: "Chép ngân sách tháng trước" }).click();
  await expect(food(page)).toHaveValue("2.000");
  await expect(rent(page)).toHaveValue("3.500");
  await expect(income(page)).toHaveValue("");

  await page.reload();
  await expect(rent(page)).toHaveValue("");
});

test("F5 có số sai hoặc mất mạng thì không lưu, giữ nguyên số đang gõ", async ({ page, context }) => {
  await page.goto("/budget?m=2001-10");
  await income(page).fill("15.000");
  await food(page).fill("1.25");
  await save(page).click();
  await expect(page.getByText("Có số tiền chưa đúng, chưa lưu.")).toBeVisible();

  await food(page).fill("3.000");
  await context.setOffline(true);
  await save(page).click();
  await expect(page.getByText("Chưa lưu được. Kiểm tra mạng rồi thử lại.")).toBeVisible();
  await expect(food(page)).toHaveValue("3.000");

  await context.setOffline(false);
  await page.reload();
  await expect(income(page)).toHaveValue("");
});
