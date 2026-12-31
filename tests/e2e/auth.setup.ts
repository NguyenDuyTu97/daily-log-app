import { writeFileSync } from "node:fs";
import { test } from "@playwright/test";
import { SESSION } from "../../playwright.config";
import { connectAs } from "../supabase";
import { removeTestData } from "./data";
import { signIn } from "./sign-in";

test("đăng nhập và dọn dữ liệu test cũ", async ({ page }) => {
  const { client } = await connectAs("A");
  await removeTestData(client);
  await signIn(page);
  await page.context().storageState({ path: SESSION });

  const { data } = await client.auth.getSession();
  writeFileSync(`${SESSION}.token`, JSON.stringify({ accessToken: data.session?.access_token }));
});
