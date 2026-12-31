import { defineConfig } from "@playwright/test";

export const SESSION = "test-results/session.json";

const url = "http://localhost:3100";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: url,
    browserName: "chromium",
    viewport: { width: 360, height: 740 },
    trace: "retain-on-failure",
  },
  // Đăng nhập một lần rồi dùng lại phiên: Supabase chặn khi đăng nhập dồn dập.
  projects: [
    { name: "setup", testMatch: "auth.setup.ts", teardown: "cleanup" },
    { name: "cleanup", testMatch: "cleanup.teardown.ts" },
    { name: "app", dependencies: ["setup"], use: { storageState: SESSION } },
  ],
  webServer: { command: "npm run start -- -p 3100", url },
});
