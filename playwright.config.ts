import { defineConfig } from "@playwright/test";

const url = "http://localhost:3100";

export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: url,
    browserName: "chromium",
    viewport: { width: 360, height: 740 },
    trace: "retain-on-failure",
  },
  webServer: { command: "npm run start -- -p 3100", url },
});
