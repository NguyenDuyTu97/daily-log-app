import { expect, test } from "@playwright/test";

// Điện thoại tải thông tin cài đặt mà không gửi cookie, nên phải đọc được khi chưa đăng nhập.
test.use({ storageState: { cookies: [], origins: [] } });

test("Quy tắc chung: cài được ra màn hình chính, mở lên như app", async ({ page, context }) => {
  await page.goto("/login");

  const cdp = await context.newCDPSession(page);
  const { data, errors } = await cdp.send("Page.getAppManifest");
  expect(errors).toEqual([]);
  const manifest = JSON.parse(data ?? "") as {
    name: string;
    start_url: string;
    display: string;
    icons: { src: string; sizes: string; purpose?: string }[];
  };
  expect(manifest).toMatchObject({ name: "Sổ chi tiêu", start_url: "/", display: "standalone" });
  expect(manifest.icons.map(({ sizes }) => sizes)).toEqual(expect.arrayContaining(["192x192", "512x512"]));
  expect(manifest.icons.some(({ purpose }) => purpose === "maskable")).toBe(true);

  // iPhone lấy biểu tượng từ thẻ riêng, không lấy trong manifest.
  const appleIcon = await page.locator('link[rel="apple-touch-icon"]').getAttribute("href");
  for (const src of [...manifest.icons.map((icon) => icon.src), appleIcon!]) {
    const response = await page.request.get(src, { maxRedirects: 0 });
    expect(response.status(), src).toBe(200);
    expect(response.headers()["content-type"], src).toBe("image/png");
  }
});
