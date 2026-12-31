"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { validateName } from "./validation";

export type CategoryResult = { ok: true } | { ok: false; error: string };

export type CategoryChange = { id: string; name: string; isNew: boolean };

const GONE = "Danh mục này không còn nữa.";

/** Danh mục mới dùng id do form giữ, để thử lại sau khi mất phản hồi không bị báo trùng tên. */
export async function saveCategory({ id, name, isNew }: CategoryChange): Promise<CategoryResult> {
  const checked = validateName(name);
  if (!checked.ok) return checked;

  const supabase = await createClient();
  const table = supabase.from("categories");
  const { data, error } = await (isNew
    ? table.upsert({ id, name: checked.name }).select("id")
    : table.update({ name: checked.name }).eq("id", id).select("id"));
  if (error) {
    console.error("saveCategory", error.code);
    return { ok: false, error: error.code === "23505" ? "Đã có danh mục tên này." : "Chưa lưu được. Thử lại sau ít phút." };
  }
  revalidatePath("/", "layout");
  return data.length > 0 ? { ok: true } : { ok: false, error: GONE };
}

export async function deleteCategory(id: string, name: string): Promise<CategoryResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) {
    console.error("deleteCategory", error.code);
    return {
      ok: false,
      error:
        error.code === "23503"
          ? `Không xoá được “${name}” vì đang có khoản chi, ngân sách hoặc mẫu cố định dùng danh mục này.`
          : "Chưa xoá được. Thử lại sau ít phút.",
    };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}
