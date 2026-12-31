import { writeFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { SESSION } from "../../playwright.config";
import { connectAs } from "../supabase";
import { signIn } from "./sign-in";

test("đăng nhập và dọn dữ liệu test cũ", async ({ page }) => {
  const { client } = await connectAs("A");
  const { error } = await client.from("expenses").delete().lt("spent_on", "2002-01-01");
  expect(error).toBeNull();
  await signIn(page);
  await page.context().storageState({ path: SESSION });

  const { data } = await client.auth.getSession();
  writeFileSync(`${SESSION}.token`, JSON.stringify({ accessToken: data.session?.access_token }));
});
