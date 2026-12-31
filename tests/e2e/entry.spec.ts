import { expect, test, type Page } from "@playwright/test";
import { formatDate, today } from "../../src/lib/dates";

// Mỗi test dùng một ngày riêng trong năm 2001; auth.setup.ts dọn năm này trước khi chạy.
async function openDay(page: Page, date: string) {
  await page.goto("/");
  await page.getByLabel("Ngày", { exact: true }).fill(date);
  await expect(page.getByRole("region", { name: `Ngày ${formatDate(date)}` })).toContainText("Ngày này chưa có khoản nào.");
}

const description = (page: Page) => page.getByLabel("Nội dung");
const amount = (page: Page) => page.getByLabel("Số tiền (nghìn đồng)");
const save = (page: Page) => page.getByRole("button", { name: "Lưu" });
const rows = (page: Page) => page.getByRole("listitem");
const total = (page: Page) => page.getByTestId("day-total");

async function fill(page: Page, name: string, money: string) {
  await description(page).fill(name);
  await amount(page).fill(money);
  await page.getByRole("button", { name: "Tiền ăn" }).click();
}

test("F1.2 mở form thì ngày là hôm nay, con trỏ ở ô nội dung", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByLabel("Ngày", { exact: true })).toHaveValue(today());
  await expect(description(page)).toBeFocused();
});

test("F1.2 đổi ngày khi trang chưa tải xong phần xử lý thì vẫn đúng ngày đã chọn", async ({ page }) => {
  await page.route("**/*.js", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  await page.getByLabel("Ngày", { exact: true }).fill("2001-01-08");
  await expect(page.getByRole("region", { name: "Ngày 08/01/2001" })).toBeVisible();
});

test("F1.3 F1.4 F1.5 nhập liên tiếp: giữ ngày, buổi, danh mục; danh sách và tổng cập nhật ngay", async ({ page }) => {
  await openDay(page, "2001-01-01");
  await page.getByRole("button", { name: "Trưa" }).click();
  await fill(page, "Bún bò", "45");
  await expect(page.getByText("= 45.000đ")).toBeVisible();
  await save(page).click();

  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page)).toContainText("Trưa · Tiền ăn");
  await expect(total(page)).toHaveText("45.000đ");
  await expect(description(page)).toHaveValue("");
  await expect(description(page)).toBeFocused();
  await expect(amount(page)).toHaveValue("");
  await expect(page.getByLabel("Ngày", { exact: true })).toHaveValue("2001-01-01");
  await expect(page.getByRole("button", { name: "Tiền ăn" })).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "Trưa" }).click();
  await expect(page.getByRole("button", { name: "Trưa" })).toHaveAttribute("aria-pressed", "false");
  await description(page).fill("Cà phê");
  await amount(page).fill("12,5");
  await save(page).click();
  await expect(rows(page)).toHaveCount(2);
  await expect(total(page)).toHaveText("57.500đ");

  await page.reload();
  await page.getByLabel("Ngày", { exact: true }).fill("2001-01-01");
  await expect(total(page)).toHaveText("57.500đ");
});

test("F1.1 F1.6 thiếu trường hoặc số tiền sai thì báo lỗi tại ô, không lưu", async ({ page }) => {
  await openDay(page, "2001-01-02");
  await save(page).click();
  await expect(page.getByText("Nhập nội dung.")).toBeVisible();
  await expect(page.getByText("Nhập số tiền lớn hơn 0")).toBeVisible();
  await expect(page.getByText("Chọn một danh mục.")).toBeVisible();

  await fill(page, "Bún bò", "1.25");
  await save(page).click();
  await expect(amount(page)).toHaveAccessibleDescription(/Nhập số tiền lớn hơn 0/);
  await expect(description(page)).toHaveValue("Bún bò");
  await expect(rows(page)).toHaveCount(0);
});

test("F1.7 bấm Lưu hai lần liên tiếp chỉ tạo một khoản", async ({ page }) => {
  await openDay(page, "2001-01-03");
  await fill(page, "Bún bò", "45");
  await save(page).evaluate((button: HTMLButtonElement) => {
    button.click();
    button.click();
  });
  await expect(rows(page)).toHaveCount(1);
  await page.reload();
  await page.getByLabel("Ngày", { exact: true }).fill("2001-01-03");
  await expect(rows(page)).toHaveCount(1);
});

test("F1.8 đã ghi nhưng mất phản hồi: giữ nội dung, thử lại không tạo khoản trùng", async ({ page }) => {
  await openDay(page, "2001-01-04");
  await fill(page, "Bún bò", "45");

  await page.route("/", async (route) => {
    await route.fetch();
    await route.abort();
  });
  await save(page).click();
  await expect(page.getByText("Chưa lưu được. Nội dung vẫn còn trên form")).toBeVisible();
  await expect(description(page)).toHaveValue("Bún bò");
  await expect(amount(page)).toHaveValue("45");

  await page.unroute("/");
  await save(page).click();
  await expect(rows(page)).toHaveCount(1);
  await expect(total(page)).toHaveText("45.000đ");
});

test("F1.8 G6 mất mạng khi đổi ngày thì chỉ danh sách báo lỗi, form còn nguyên", async ({ page, context }) => {
  await openDay(page, "2001-01-05");
  await fill(page, "Bún bò", "45");
  await context.setOffline(true);
  await page.getByLabel("Ngày", { exact: true }).fill("2001-01-06");
  await expect(page.getByText("Không tải được dữ liệu.")).toBeVisible();
  await expect(description(page)).toHaveValue("Bún bò");

  await context.setOffline(false);
  await page.getByRole("button", { name: "Thử lại" }).click();
  await expect(page.getByText("Ngày này chưa có khoản nào.")).toBeVisible();
});

test("Quy tắc chung: nội dung dài không làm màn cuộn ngang ở 360px", async ({ page }) => {
  await openDay(page, "2001-01-07");
  await fill(page, "a".repeat(200), "1.000.000");
  await save(page).click();
  await expect(rows(page)).toHaveCount(1);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});
