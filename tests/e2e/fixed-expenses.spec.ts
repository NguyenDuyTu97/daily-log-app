import { expect, test, type Page } from "@playwright/test";
import { today } from "../../src/lib/dates";

// Gợi ý luôn thuộc tháng hiện tại, nên test đổi ngày chi về năm 2001 trước khi ghi.
// Mẫu test bắt đầu bằng "E2E "; data.ts dọn trước và sau khi chạy.
const pending = (page: Page, name: string) =>
  page.getByRole("list", { name: "Chưa ghi" }).getByRole("listitem").filter({ hasText: name });
const template = (page: Page, name: string) =>
  page.getByRole("list", { name: "Mẫu" }).getByRole("listitem").filter({ hasText: name });

async function addTemplate(page: Page, name: string, { amount = "3.500", remind = "" } = {}) {
  await page.goto("/fixed-expenses");
  await page.getByLabel("Nội dung").fill(name);
  await page.getByLabel("Số tiền mặc định (nghìn đồng)").fill(amount);
  await page.getByLabel(/^Cảnh báo nếu chưa ghi/).fill(remind);
  await page.getByRole("button", { name: "Tiền nhà", exact: true }).click();
  await page.getByRole("button", { name: "Lưu mẫu" }).click();
  await expect(template(page, name)).toBeVisible();
}

test("F3.1 F3.6 tạo, sửa, xoá mẫu; ngày cảnh báo điền sẵn 10", async ({ page }) => {
  await page.goto("/more");
  await page.getByRole("link", { name: /Khoản cố định/ }).click();
  await expect(page.getByLabel(/^Cảnh báo nếu chưa ghi/)).toHaveValue("10");
  await page.getByRole("button", { name: "Lưu mẫu" }).click();
  await expect(page.getByText("Nhập nội dung.")).toBeVisible();

  await addTemplate(page, "E2E Sửa mẫu", { remind: "15" });
  await expect(page.getByLabel("Nội dung")).toHaveValue("");
  await expect(page.getByLabel(/^Cảnh báo nếu chưa ghi/)).toHaveValue("10");

  await page.getByRole("button", { name: "Sửa E2E Sửa mẫu" }).click();
  await expect(page.getByLabel(/^Cảnh báo nếu chưa ghi/)).toHaveValue("15");
  await page.getByLabel(/^Cảnh báo nếu chưa ghi/).fill("28");
  await page.getByRole("button", { name: "Lưu mẫu" }).click();
  await expect(page.getByText("Ngày cảnh báo từ 1 đến 27.")).toBeVisible();
  await page.getByLabel(/^Cảnh báo nếu chưa ghi/).fill("");
  await page.getByLabel("Số tiền mặc định (nghìn đồng)").fill("4.000");
  await page.getByRole("button", { name: "Lưu mẫu" }).click();
  await expect(template(page, "E2E Sửa mẫu")).toContainText("Tiền nhà · 4.000.000đ");
  await expect(pending(page, "E2E Sửa mẫu").getByLabel("Nghìn đồng")).toHaveValue("4.000");

  await page.getByRole("button", { name: "Xoá E2E Sửa mẫu" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Xoá", exact: true }).click();
  await expect(template(page, "E2E Sửa mẫu")).toHaveCount(0);
  await expect(pending(page, "E2E Sửa mẫu")).toHaveCount(0);
});

test("F3.3 F3.4 sửa ngày, số tiền rồi xác nhận mới ghi; xoá khoản đã ghi thì gợi ý lại", async ({ page }) => {
  await addTemplate(page, "E2E Ghi một lần");
  const card = pending(page, "E2E Ghi một lần");
  await expect(card.getByLabel("Ngày")).toHaveValue(today());
  await card.getByLabel("Ngày").fill("2001-02-20");
  await card.getByLabel("Nghìn đồng").fill("1.25");
  await card.getByRole("button", { name: "Xác nhận ghi" }).click();
  await expect(card.getByText("Nhập số tiền lớn hơn 0")).toBeVisible();
  await card.getByLabel("Nghìn đồng").fill("3.700");
  await card.getByRole("button", { name: "Xác nhận ghi" }).click();
  await expect(card).toHaveCount(0);

  await page.goto("/month/2001-02-20");
  const saved = page.getByRole("button", { name: /E2E Ghi một lần/ });
  await expect(saved).toContainText("3.700.000đ");
  await saved.click();
  await page.getByRole("button", { name: "Xoá khoản này" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Xoá" }).click();
  await expect(saved).toHaveCount(0);

  await page.goto("/fixed-expenses");
  await expect(card).toBeVisible();
});

test("F3.4 đã ghi nhưng mất phản hồi, hoặc đã ghi ở máy khác: không tạo khoản trùng", async ({ page, context }) => {
  await addTemplate(page, "E2E Mất phản hồi");
  const card = pending(page, "E2E Mất phản hồi");
  await card.getByLabel("Ngày").fill("2001-02-21");
  const other = await context.newPage();
  await other.goto("/fixed-expenses");
  await expect(pending(other, "E2E Mất phản hồi")).toBeVisible();

  await page.route("/fixed-expenses", async (route) => {
    await route.fetch();
    await route.abort();
  });
  await card.getByRole("button", { name: "Xác nhận ghi" }).click();
  await expect(card.getByText("Chưa lưu được. Kiểm tra mạng rồi thử lại.")).toBeVisible();
  await page.unroute("/fixed-expenses");
  await card.getByRole("button", { name: "Xác nhận ghi" }).click();
  await expect(card).toHaveCount(0);

  await pending(other, "E2E Mất phản hồi").getByLabel("Ngày").fill("2001-02-21");
  await pending(other, "E2E Mất phản hồi").getByRole("button", { name: "Xác nhận ghi" }).click();
  await expect(other.getByText("Khoản này đã ghi rồi.")).toBeVisible();
  await expect(pending(other, "E2E Mất phản hồi")).toHaveCount(0);

  await page.goto("/month/2001-02-21");
  await expect(page.getByRole("button", { name: /E2E Mất phản hồi/ })).toHaveCount(1);
});

test("F3.5 F3.7 quá hạn thì màn nhập cảnh báo, chạm vào mở khoản cố định, bỏ qua thì hết", async ({ page }) => {
  await addTemplate(page, "E2E Quá hạn", { remind: "1" });
  await addTemplate(page, "E2E Không nhắc");
  const month = Number(today().slice(5, 7));
  // Ngày 1 thì chưa quá hạn ngày 1; mốc ngày 10 và 11 đã có ở overdue.test.ts.
  const isOverdue = Number(today().slice(8)) > 1;
  const warning = page.getByRole("link", { name: `E2E Quá hạn tháng ${month} chưa ghi (hạn ngày 1)` });

  await page.goto("/");
  await expect(page.getByLabel("Nội dung")).toBeFocused();
  await expect(warning).toHaveCount(isOverdue ? 1 : 0);
  await expect(page.getByText("E2E Không nhắc")).toHaveCount(0);
  if (isOverdue) await warning.click();
  else await page.goto("/fixed-expenses");

  await pending(page, "E2E Quá hạn").getByRole("button", { name: "Bỏ qua tháng này" }).click();
  await expect(pending(page, "E2E Quá hạn")).toHaveCount(0);
  await expect(template(page, "E2E Quá hạn")).toBeVisible();
  await page.goto("/");
  await expect(page.getByLabel("Nội dung")).toBeFocused();
  await expect(warning).toHaveCount(0);
});

test("Quy tắc chung: tên mẫu dài không làm màn cuộn ngang ở 360px", async ({ page }) => {
  await addTemplate(page, `E2E ${"a".repeat(196)}`, { remind: "1", amount: "1.000.000" });
  for (const path of ["/fixed-expenses", "/"]) {
    await page.goto(path);
    await expect(page.getByLabel("Nội dung")).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBe(0);
  }
});
