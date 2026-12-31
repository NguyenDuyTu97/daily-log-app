import { expect, test, type Page } from "@playwright/test";
import { addExpense } from "./data";

// Danh mục test đều bắt đầu bằng "E2E "; auth.setup.ts dọn trước khi chạy.
const input = (page: Page) => page.getByRole("textbox");
const save = (page: Page) => page.getByRole("button", { name: "Lưu danh mục" });
const row = (page: Page, name: string) =>
  page.getByRole("listitem").filter({ has: page.getByText(name, { exact: true }) });

async function add(page: Page, name: string) {
  await page.getByLabel("Thêm danh mục").fill(name);
  await save(page).click();
  await expect(row(page, name)).toBeVisible();
}

test("F4.2 thêm danh mục, dùng được ngay ở màn nhập; đổi tên thì khoản đã ghi hiện tên mới", async ({ page }) => {
  await page.goto("/more");
  await page.getByRole("link", { name: /Danh mục/ }).click();
  await add(page, "E2E Thú cưng");
  await expect(input(page)).toHaveValue("");
  await addExpense("2001-02-10", "Hạt cho mèo", 90_000, "E2E Thú cưng");

  await page.getByRole("button", { name: "Đổi tên E2E Thú cưng" }).click();
  await expect(page.getByLabel("Đổi tên danh mục")).toHaveValue("E2E Thú cưng");
  await page.getByLabel("Đổi tên danh mục").fill("E2E Mèo");
  await save(page).click();
  await expect(row(page, "E2E Mèo")).toBeVisible();
  await expect(row(page, "E2E Thú cưng")).toHaveCount(0);
  await expect(page.getByLabel("Thêm danh mục")).toHaveValue("");

  await page.getByRole("link", { name: "Nhập" }).click();
  await expect(page.getByRole("button", { name: "E2E Mèo", exact: true })).toBeVisible();
  await page.goto("/month/2001-02-10");
  await expect(page.getByRole("button", { name: /Hạt cho mèo\s*E2E Mèo/ })).toBeVisible();
});

test("F4.2 trùng tên thì báo lỗi, không phân biệt hoa thường, cả khi thêm lẫn đổi tên", async ({ page }) => {
  await page.goto("/categories");
  await add(page, "E2E Sách");
  await page.getByLabel("Thêm danh mục").fill(" e2e SÁCH ");
  await save(page).click();
  await expect(page.getByText("Đã có danh mục tên này.")).toBeVisible();
  await expect(input(page)).toHaveValue(" e2e SÁCH ");

  await page.getByRole("button", { name: "Đổi tên E2E Sách" }).click();
  await page.getByLabel("Đổi tên danh mục").fill("tiền ĂN");
  await save(page).click();
  await expect(page.getByText("Đã có danh mục tên này.")).toBeVisible();

  // Chỉ đổi hoa thường của chính nó thì được.
  await page.getByLabel("Đổi tên danh mục").fill("E2E sách");
  await save(page).click();
  await expect(row(page, "E2E sách")).toBeVisible();
});

test("F4.2 tên trống thì báo lỗi", async ({ page }) => {
  await page.goto("/categories");
  await page.getByLabel("Thêm danh mục").fill("   ");
  await save(page).click();
  await expect(page.getByText("Nhập tên danh mục.")).toBeVisible();
});

test("F4.2 đã thêm nhưng mất phản hồi: giữ tên, thử lại không báo trùng oan", async ({ page }) => {
  await page.goto("/categories");
  await page.getByLabel("Thêm danh mục").fill("E2E Mất mạng");
  await page.route("/categories", async (route) => {
    await route.fetch();
    await route.abort();
  });
  await save(page).click();
  await expect(page.getByText("Chưa lưu được. Kiểm tra mạng rồi thử lại.")).toBeVisible();
  await expect(input(page)).toHaveValue("E2E Mất mạng");

  await page.unroute("/categories");
  await save(page).click();
  await expect(row(page, "E2E Mất mạng")).toHaveCount(1);
});

test("F4.3 danh mục đang dùng thì không xoá được và nêu lý do; hết dùng thì xoá được", async ({ page }) => {
  await page.goto("/categories");
  await add(page, "E2E Đang dùng");
  await add(page, "E2E Không dùng");
  await addExpense("2001-02-11", "Khoản dùng danh mục", 10_000, "E2E Đang dùng");

  const confirm = page.getByRole("alertdialog", { name: "Xác nhận xoá" });
  await page.getByRole("button", { name: "Xoá E2E Đang dùng" }).click();
  await confirm.getByRole("button", { name: "Xoá", exact: true }).click();
  await expect(
    page.getByText("Không xoá được “E2E Đang dùng” vì đang có khoản chi, ngân sách hoặc mẫu cố định dùng danh mục này."),
  ).toBeVisible();
  await expect(row(page, "E2E Đang dùng")).toBeVisible();

  await page.getByRole("button", { name: "Xoá E2E Không dùng" }).click();
  await confirm.getByRole("button", { name: "Giữ lại" }).click();
  await expect(row(page, "E2E Không dùng")).toBeVisible();
  await page.getByRole("button", { name: "Xoá E2E Không dùng" }).click();
  await confirm.getByRole("button", { name: "Xoá", exact: true }).click();
  await expect(row(page, "E2E Không dùng")).toHaveCount(0);
});

test("Quy tắc chung: tên danh mục dài không làm màn cuộn ngang ở 360px", async ({ page }) => {
  await page.goto("/categories");
  await add(page, `E2E ${"a".repeat(46)}`);
  for (const path of ["/categories", "/"]) {
    await page.goto(path);
    await expect(page.getByText(/E2E a+/)).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBe(0);
  }
});
