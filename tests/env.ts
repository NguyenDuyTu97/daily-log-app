import { existsSync } from "node:fs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

export function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Thiếu ${name}, xem .env.example`);
  return value;
}

export function testUser(key: "A" | "B") {
  return { email: env(`TEST_USER_${key}_EMAIL`), password: env(`TEST_USER_${key}_PASSWORD`) };
}
