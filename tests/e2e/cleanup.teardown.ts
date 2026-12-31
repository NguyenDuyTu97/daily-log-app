import { test } from "@playwright/test";
import { removeTestData } from "./data";

test("dọn dữ liệu test", async () => {
  await removeTestData();
});
