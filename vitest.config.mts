import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      {
        resolve: { alias: { "@": `${import.meta.dirname}/src` } },
        test: { name: "unit", include: ["src/**/*.test.ts"] },
      },
      // Chạy trên dự án Supabase để thử, cần tài khoản test trong .env.local.
      { test: { name: "db", include: ["tests/db/**/*.test.ts"], isolate: false, fileParallelism: false } },
    ],
  },
});
