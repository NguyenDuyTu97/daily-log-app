import { expect, test, type BrowserContext } from "@playwright/test";

const MINUTE = 60;
const now = () => Math.floor(Date.now() / 1000);

/** Phiên nằm trong cookie, có thể bị chia thành nhiều phần. */
async function readSession(context: BrowserContext) {
  const parts = (await context.cookies())
    .filter(({ name }) => /^sb-.+-auth-token(\.\d+)?$/.test(name))
    .sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));
  const text = parts.map(({ value }) => value).join("").replace(/^base64-/, "");
  return { parts, session: JSON.parse(Buffer.from(text, "base64url").toString()) as { expires_at: number } };
}

test("F7.1 phiên sắp hết hạn thì gia hạn sớm, để đồng hồ máy chủ lệch vài phút vẫn dùng được", async ({ page, context }) => {
  const { parts, session } = await readSession(context);
  const value = `base64-${Buffer.from(JSON.stringify({ ...session, expires_at: now() + 5 * MINUTE })).toString("base64url")}`;
  const size = Math.ceil(value.length / parts.length);
  await context.addCookies(parts.map((part, i) => ({ ...part, value: value.slice(i * size, (i + 1) * size) })));

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Ghi khoản chi" })).toBeVisible();
  expect((await readSession(context)).session.expires_at).toBeGreaterThan(now() + 30 * MINUTE);
});
