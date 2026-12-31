"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/button";
import { ChipGroup } from "@/components/chip-group";
import { FieldError } from "@/components/field-error";
import { MoneyField } from "@/components/money-field";
import { TextField } from "@/components/text-field";
import { categoryIconPath } from "@/features/categories/category-icon";
import type { Category } from "@/features/categories/queries";
import { MAX_DESCRIPTION } from "@/features/expenses/validation";
import { newId } from "@/lib/id";
import { toThousandsInput } from "@/lib/money";
import { saveTemplate } from "./actions";
import type { FixedExpense } from "./queries";
import { useFixedAction } from "./use-fixed-action";
import { validateTemplate, type TemplateErrors, type TemplateInput } from "./validation";

type Props = {
  /** Mẫu đang sửa; null là thêm mới. */
  template: FixedExpense | null;
  categories: Category[];
  onDone: (notice?: string) => void;
};

/** Component cha đặt key theo mẫu để form mở lại từ đầu khi đổi mẫu. */
export function TemplateForm({ template, categories, onDone }: Props) {
  const [draft, setDraft] = useState<Omit<TemplateInput, "id">>({
    description: template?.description ?? "",
    amount: template ? toThousandsInput(template.amount) : "",
    categoryId: template?.categoryId ?? null,
    remindAfterDay: template ? String(template.remindAfterDay ?? "") : "10",
  });
  const [errors, setErrors] = useState<TemplateErrors>({});
  const [message, setMessage] = useState<string>();
  const { busy, run } = useFixedAction();
  const createdId = useRef<string>(null);

  const descriptionRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (template) descriptionRef.current?.focus();
  }, [template]);

  const change = (patch: Partial<TemplateInput>) => setDraft((current) => ({ ...current, ...patch }));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    const input = { id: template?.id ?? (createdId.current ??= newId()), ...draft };
    const checked = validateTemplate(input);
    setErrors(checked.ok ? {} : checked.fieldErrors);
    setMessage(undefined);
    if (!checked.ok) return;

    const result = await run(() => saveTemplate(input, !template));
    if (result.ok) return onDone(result.notice);
    setErrors(result.fieldErrors ?? {});
    setMessage(result.error);
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="flex flex-col gap-3 rounded-[14px] border border-line bg-white p-3.5"
    >
      <h2 className="font-bold">{template ? "Sửa mẫu" : "Thêm mẫu"}</h2>
      <TextField
        ref={descriptionRef}
        label="Nội dung"
        autoComplete="off"
        maxLength={MAX_DESCRIPTION}
        value={draft.description}
        onChange={(event) => change({ description: event.target.value })}
        error={errors.description}
        readOnly={busy}
      />
      <MoneyField
        label="Số tiền mặc định (nghìn đồng)"
        placeholder=""
        value={draft.amount}
        onChange={(amount) => change({ amount })}
        error={errors.amount}
        readOnly={busy}
      />
      <TextField
        label="Cảnh báo nếu chưa ghi sau ngày (1–27, để trống nếu không cần)"
        inputMode="numeric"
        autoComplete="off"
        maxLength={2}
        value={draft.remindAfterDay}
        onChange={(event) => change({ remindAfterDay: event.target.value.replace(/\D/g, "") })}
        error={errors.remindAfterDay}
        readOnly={busy}
      />
      <ChipGroup
        label="Danh mục"
        options={categories.map(({ id, name, icon }) => ({ value: id, label: name, icon: categoryIconPath(icon) }))}
        value={draft.categoryId}
        onPick={(categoryId) => change({ categoryId })}
      />
      <FieldError>{errors.categoryId}</FieldError>
      <FieldError>{message}</FieldError>
      <Button type="submit" icon="save" disabled={busy}>
        Lưu mẫu
      </Button>
      {template && (
        <Button variant="secondary" icon="close" disabled={busy} onClick={() => onDone()}>
          Huỷ sửa
        </Button>
      )}
    </form>
  );
}
