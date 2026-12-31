import { expect, test, type Page } from "@playwright/test";
import { monthOf, today } from "../../src/lib/dates";
import { addExpense } from "./expenses";

const dialog = (page: Page) => page.getByRole("alertdialog", { name: "Xác nhận xoá" });
const monthTotal = (page: Page) => page.getByTestId("month-total");
const days = (page: Page) => page.getByRole("main").getByRole("listitem");

test("F2.1 F2.2 tổng tháng, danh sách ngày mới nhất ở trên, chuyển tháng", async ({ page }) => {
  await addExpense("2001-03-31", "Bún bò", 45_000);
  await addExpense("2001-03-31", "Cà phê", 12_500);
  await addExpense("2001-03-02", "Đi chợ", 285_000);
  await addExpense("2001-04-01", "Đổ xăng", 80_000);

  await page.goto("/month?m=2001-03");
  await expect(monthTotal(page)).toHaveText("342.500đ");
  await expect(days(page)).toHaveText([/31\/03\/2001\s*57\.500đ/, /02\/03\/2001\s*285\.000đ/]);
  await expect(page.getByText("Bún bò")).toHaveCount(0);

  await page.getByRole("link", { name: "Tháng sau" }).click();
  await expect(page.getByRole("heading", { name: "Tháng 4/2001" })).toBeVisible();
  await expect(monthTotal(page)).toHaveText("80.000đ");
  await page.getByRole("link", { name: "Tháng trước" }).click();
  await expect(monthTotal(page)).toHaveText("342.500đ");
});

test("F2.2 thiếu hoặc sai tháng thì mở tháng hiện tại", async ({ page }) => {
  const [year, month] = monthOf(today()).split("-");
  for (const url of ["/month", "/month?m=2001-13", "/month?m=abc"]) {
    await page.goto(url);
    await expect(page.getByRole("heading", { name: `Tháng ${Number(month)}/${year}` })).toBeVisible();
  }
});

test("Quy tắc chung: tháng chưa có khoản nào thì hiện trạng thái rỗng", async ({ page }) => {
  await page.goto("/month?m=2001-12");
  await expect(page.getByText("Tháng này chưa có khoản chi.")).toBeVisible();
});

test("F2.3 F2.6 sửa mọi trường ở màn chi tiết, quay lại đúng tháng với tổng mới", async ({ page }) => {
  await addExpense("2001-05-10", "Bún bò", 45_000);
  await page.goto("/month?m=2001-05");
  await days(page).getByRole("link").click();
  await expect(page.getByRole("heading", { name: "Ngày 10/05/2001" })).toBeVisible();

  await page.getByRole("button", { name: /Bún bò/ }).click();
  await expect(page.getByLabel("Số tiền (nghìn đồng)")).toHaveValue("45");
  await page.getByLabel("Số tiền (nghìn đồng)").fill("1.25");
  await page.getByRole("button", { name: "Lưu" }).click();
  await expect(page.getByText("Nhập số tiền lớn hơn 0")).toBeVisible();

  await page.getByLabel("Số tiền (nghìn đồng)").fill("12,5");
  await page.getByLabel("Nội dung").fill("Đổ xăng");
  await page.getByRole("button", { name: "Tối" }).click();
  await page.getByRole("button", { name: /^Tiền khác/ }).click();
  await page.getByRole("button", { name: "Lưu" }).click();
  await expect(days(page)).toHaveText([/Đổ xăng\s*Tối · Tiền khác.*12\.500đ/]);
  await expect(page.getByRole("button", { name: "Lưu" })).toHaveCount(0);

  await page.getByRole("link", { name: "Tháng 5/2001" }).click();
  await expect(monthTotal(page)).toHaveText("12.500đ");
});

test("F2.4 đổi ngày sang tháng khác thì tổng cả hai tháng đều đúng, kể cả khi bấm nút quay lại", async ({ page }) => {
  await addExpense("2001-09-30", "Ở lại", 10_000);
  await addExpense("2001-09-30", "Chuyển đi", 20_000);
  await page.goto("/month?m=2001-10");
  await expect(page.getByText("Tháng này chưa có khoản chi.")).toBeVisible();
  await page.getByRole("link", { name: "Tháng trước" }).click();
  await expect(monthTotal(page)).toHaveText("30.000đ");
  await days(page).getByRole("link").click();

  await page.getByRole("button", { name: /Chuyển đi/ }).click();
  await page.getByLabel("Ngày", { exact: true }).fill("2001-10-01");
  await page.getByRole("button", { name: "Lưu" }).click();
  await expect(days(page)).toHaveCount(1);
  await expect(page.getByTestId("day-total")).toHaveText("10.000đ");

  await page.goBack();
  await expect(monthTotal(page)).toHaveText("10.000đ");
  await page.getByRole("link", { name: "Tháng sau" }).click();
  await expect(monthTotal(page)).toHaveText("20.000đ");
});

test("F2.5 xoá phải xác nhận; giữ lại thì không mất", async ({ page }) => {
  await addExpense("2001-11-05", "Bún bò", 45_000);
  await page.goto("/month/2001-11-05");
  await page.getByRole("button", { name: /Bún bò/ }).click();
  await page.getByRole("button", { name: "Xoá khoản này" }).click();
  await expect(dialog(page)).toContainText("Xoá “Bún bò”? Không khôi phục được.");
  await dialog(page).getByRole("button", { name: "Giữ lại" }).click();
  await expect(days(page)).toHaveCount(1);

  await page.getByRole("button", { name: "Xoá khoản này" }).click();
  await dialog(page).getByRole("button", { name: "Xoá" }).click();
  await expect(page.getByText("Ngày này không còn khoản nào.")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Ngày này không còn khoản nào.")).toBeVisible();
});

test("G6 mất mạng khi sửa thì báo lỗi, giữ nội dung", async ({ page, context }) => {
  await addExpense("2001-11-06", "Bún bò", 45_000);
  await page.goto("/month/2001-11-06");
  await page.getByRole("button", { name: /Bún bò/ }).click();
  await page.getByLabel("Nội dung").fill("Phở");
  await context.setOffline(true);
  await page.getByRole("button", { name: "Lưu" }).click();
  await expect(page.getByText("Chưa lưu được.")).toBeVisible();
  await expect(page.getByLabel("Nội dung")).toHaveValue("Phở");
});
