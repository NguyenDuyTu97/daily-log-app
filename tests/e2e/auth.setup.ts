import { test } from "@playwright/test";
import { SESSION } from "../../playwright.config";
import { signIn } from "./sign-in";

test("đăng nhập", async ({ page }) => {
  await signIn(page);
  await page.context().storageState({ path: SESSION });
});
