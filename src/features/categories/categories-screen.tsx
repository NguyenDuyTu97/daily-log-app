"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/button";
import { ConfirmDelete } from "@/components/confirm-delete";
import { FieldError } from "@/components/field-error";
import { IconPath } from "@/components/icon";
import { TextField } from "@/components/text-field";
import { newId } from "@/lib/id";
import { useHydrated } from "@/lib/use-hydrated";
import { deleteCategory, saveCategory, type CategoryResult } from "./actions";
import { categoryIconPath } from "./category-icon";
import type { Category } from "./queries";
import { MAX_NAME, validateName } from "./validation";

export function CategoriesScreen({ categories }: { categories: Category[] }) {
  const [renaming, setRenaming] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string>();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const ready = useHydrated();
  const inputRef = useRef<HTMLInputElement>(null);
  // Giữ nguyên tới khi thêm được, để thử lại không bị báo trùng tên.
  const newCategoryId = useRef<string>(null);

  function edit(category: Category | null) {
    setRenaming(category);
    setName(category?.name ?? "");
    setNameError(undefined);
    setDeletingId(null);
    setDeleteError(undefined);
    if (category) inputRef.current?.focus();
  }

  async function run(action: () => Promise<CategoryResult>, offline: string) {
    setBusy(true);
    const result = await action().catch((): CategoryResult => ({ ok: false, error: offline }));
    setBusy(false);
    return result;
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    const checked = validateName(name);
    setNameError(checked.ok ? undefined : checked.error);
    if (!checked.ok) return;

    const id = renaming?.id ?? (newCategoryId.current ??= newId());
    const result = await run(
      () => saveCategory({ id, name, isNew: !renaming }),
      "Chưa lưu được. Kiểm tra mạng rồi thử lại.",
    );
    if (!result.ok) return setNameError(result.error);
    if (!renaming) newCategoryId.current = null;
    edit(null);
  }

  async function remove(category: Category) {
    const result = await run(
      () => deleteCategory(category.id, category.name),
      "Chưa xoá được. Kiểm tra mạng rồi thử lại.",
    );
    setDeletingId(null);
    setDeleteError(result.ok ? undefined : result.error);
    if (result.ok && renaming?.id === category.id) edit(null);
  }

  return (
    <>
      <ul className="rounded-[14px] border border-line bg-white px-3.5 py-1">
        {categories.map((category) => (
          <li key={category.id} className="flex flex-col gap-2 border-b border-line py-2 last:border-0">
            <div className="flex items-center gap-2">
              <IconPath d={categoryIconPath(category.icon)} />
              <span className="min-w-0 flex-1 wrap-anywhere">{category.name}</span>
              <Button
                variant="secondary"
                icon="edit"
                aria-label={`Đổi tên ${category.name}`}
                disabled={busy}
                onClick={() => edit(category)}
              />
              <Button
                variant="danger"
                icon="trash"
                aria-label={`Xoá ${category.name}`}
                disabled={busy}
                onClick={() => {
                  setDeleteError(undefined);
                  setDeletingId(category.id);
                }}
              />
            </div>
            {deletingId === category.id && (
              <ConfirmDelete
                name={category.name}
                busy={busy}
                onConfirm={() => remove(category)}
                onCancel={() => setDeletingId(null)}
              />
            )}
          </li>
        ))}
      </ul>
      <FieldError>{deleteError}</FieldError>
      <form onSubmit={submit} noValidate className="rounded-[14px] border border-line bg-white p-3.5">
        <fieldset disabled={!ready} className="flex min-w-0 flex-col gap-3">
          <TextField
            ref={inputRef}
            label={renaming ? "Đổi tên danh mục" : "Thêm danh mục"}
            autoComplete="off"
            maxLength={MAX_NAME}
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={nameError}
            readOnly={busy}
          />
          <Button type="submit" icon="save" disabled={busy}>
            Lưu danh mục
          </Button>
          {renaming && (
            <Button variant="secondary" icon="close" disabled={busy} onClick={() => edit(null)}>
              Huỷ đổi tên
            </Button>
          )}
        </fieldset>
      </form>
    </>
  );
}
