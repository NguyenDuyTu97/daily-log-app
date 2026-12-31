import type { Page } from "@playwright/test";
import { testUser } from "../env";

export async function signIn(page: Page) {
  const { email, password } = testUser("A");
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Mật khẩu").fill(password);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await page.waitForURL("/");
}
