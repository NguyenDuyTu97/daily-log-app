import { expect, test } from "@playwright/test";
import { signIn } from "./sign-in";

test("F7.1 mật khẩu mới dưới 8 ký tự thì báo lỗi", async ({ page }) => {
  await page.goto("/set-password");
  await page.getByLabel("Mật khẩu mới").fill("1234567");
  await page.getByRole("button", { name: "Lưu" }).click();
  await expect(page.getByText("Mật khẩu cần ít nhất 8 ký tự.")).toBeVisible();
});

test.describe("chưa đăng nhập", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  for (const path of ["/", "/month", "/summary", "/more", "/set-password"]) {
    test(`F7.3 chưa đăng nhập mà mở ${path} thì về trang đăng nhập`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL("/login");
    });
  }

  test("F7.1 đăng nhập rồi đăng xuất, sau đó không vào lại được trang bên trong", async ({ page }) => {
    await signIn(page);
    await expect(page.getByRole("heading", { name: "Ghi khoản chi" })).toBeVisible();

    await page.getByRole("link", { name: "Thêm" }).click();
    await page.getByRole("button", { name: "Đăng xuất" }).click();
    await expect(page).toHaveURL("/login");
    await page.goto("/");
    await expect(page).toHaveURL("/login");
  });

  test("F7.1 sai mật khẩu thì báo lỗi và giữ email đã nhập", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("khong-ton-tai@example.com");
    await page.getByLabel("Mật khẩu").fill("sai-mat-khau");
    await page.getByRole("button", { name: "Đăng nhập" }).click();
    await expect(page.getByText("Email hoặc mật khẩu không đúng.")).toBeVisible();
    await expect(page.getByLabel("Email")).toHaveValue("khong-ton-tai@example.com");
  });

  test("F7.1 mất mạng khi đăng nhập thì báo lỗi và giữ form", async ({ page, context }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("a@example.com");
    await page.getByLabel("Mật khẩu").fill("mat-khau-mau");
    await context.setOffline(true);
    await page.getByRole("button", { name: "Đăng nhập" }).click();
    await expect(page.getByText("Không kết nối được. Kiểm tra mạng rồi thử lại.")).toBeVisible();
    await expect(page.getByLabel("Email")).toHaveValue("a@example.com");
  });

  test("F7.1 liên kết trong email hỏng hoặc hết hạn thì về đăng nhập kèm lý do", async ({ page }) => {
    await page.goto("/auth/confirm?type=recovery&token_hash=sai");
    await expect(page).toHaveURL("/login?error=link");
    await expect(page.getByText("Liên kết đã hết hạn hoặc đã dùng.")).toBeVisible();
  });

  test("F7.2 không có trang đăng ký", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByText("Đăng ký")).toHaveCount(0);
  });
});
