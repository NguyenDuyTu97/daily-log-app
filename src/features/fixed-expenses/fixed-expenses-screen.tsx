"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { ConfirmDelete } from "@/components/confirm-delete";
import { FieldError } from "@/components/field-error";
import type { Category } from "@/features/categories/queries";
import { formatMonth } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { useHydrated } from "@/lib/use-hydrated";
import { deleteTemplate } from "./actions";
import { PendingCard } from "./pending-card";
import type { FixedExpense, PendingFixedExpense } from "./queries";
import { TemplateForm } from "./template-form";
import { useFixedAction } from "./use-fixed-action";

type Props = {
  today: string;
  month: string;
  pending: PendingFixedExpense[];
  templates: FixedExpense[];
  categories: Category[];
};

export function FixedExpensesScreen({ today, month, pending, templates, categories }: Props) {
  const [editing, setEditing] = useState<FixedExpense | null>(null);
  // Tăng sau mỗi lần lưu để form thêm mới trở về trống.
  const [formVersion, setFormVersion] = useState(0);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string>();
  const { busy, run } = useFixedAction();
  const ready = useHydrated();

  const categoryName = (id: string) => categories.find((category) => category.id === id)?.name;

  function finishEditing(message?: string) {
    setEditing(null);
    setFormVersion((version) => version + 1);
    setNotice(message);
  }

  async function remove(template: FixedExpense) {
    const result = await run(() => deleteTemplate(template.id));
    setDeletingId(null);
    setNotice(result.ok ? undefined : result.error);
    if (result.ok && editing?.id === template.id) finishEditing();
  }

  return (
    <fieldset disabled={!ready} className="flex min-w-0 flex-col gap-3.5">
      <FieldError>{notice}</FieldError>
      <h2 className="font-bold">Chưa ghi trong {formatMonth(month).toLowerCase()}</h2>
      {pending.length === 0 ? (
        <Card>Không còn khoản nào cần ghi tháng này.</Card>
      ) : (
        <ul aria-label="Chưa ghi" className="flex flex-col gap-3">
          {pending.map((item) => (
            <PendingCard
              key={`${item.id} ${item.amount}`}
              item={item}
              category={categoryName(item.categoryId)}
              month={month}
              today={today}
              onNotice={setNotice}
            />
          ))}
        </ul>
      )}

      <h2 className="mt-2 font-bold">Mẫu khoản cố định</h2>
      {templates.length === 0 ? (
        <Card>Chưa có mẫu nào.</Card>
      ) : (
        <ul aria-label="Mẫu" className="rounded-[14px] border border-line bg-white px-3.5 py-1">
          {templates.map((template) => (
            <li key={template.id} className="flex flex-col gap-2 border-b border-line py-2 last:border-0">
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1 wrap-anywhere">
                  <div>{template.description}</div>
                  <div className="text-sm text-muted">
                    {categoryName(template.categoryId)} · {formatMoney(template.amount)}
                  </div>
                </div>
                <Button
                  variant="secondary"
                  icon="edit"
                  aria-label={`Sửa ${template.description}`}
                  disabled={busy}
                  onClick={() => {
                    setDeletingId(null);
                    setEditing(template);
                  }}
                />
                <Button
                  variant="danger"
                  icon="trash"
                  aria-label={`Xoá ${template.description}`}
                  disabled={busy}
                  onClick={() => setDeletingId(template.id)}
                />
              </div>
              {deletingId === template.id && (
                <ConfirmDelete
                  name={template.description}
                  busy={busy}
                  onConfirm={() => remove(template)}
                  onCancel={() => setDeletingId(null)}
                />
              )}
            </li>
          ))}
        </ul>
      )}
      <TemplateForm
        key={editing?.id ?? `new ${formVersion}`}
        template={editing}
        categories={categories}
        onDone={finishEditing}
      />
    </fieldset>
  );
}
