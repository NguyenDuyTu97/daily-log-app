"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/button";
import { FieldError } from "@/components/field-error";
import type { Category } from "@/features/categories/queries";
import { toThousandsInput } from "@/lib/money";
import { deleteExpense, updateExpense, type ChangeResult } from "./actions";
import { ExpenseFields, type Draft } from "./expense-fields";
import type { Expense } from "./queries";
import { validateExpense, type ExpenseErrors } from "./validation";

type Props = { expense: Expense; date: string; categories: Category[]; onClose: (notice?: string) => void };

export function ExpenseEditor({ expense, date, categories, onClose }: Props) {
  const [draft, setDraft] = useState<Draft>({
    spentOn: date,
    dayPart: expense.dayPart,
    description: expense.description,
    amount: toThousandsInput(expense.amount),
    categoryId: expense.categoryId,
  });
  const [errors, setErrors] = useState<ExpenseErrors>({});
  const [message, setMessage] = useState<string>();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  // Form mở ở đầu trang, còn khoản vừa chạm có thể nằm tận cuối danh sách.
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    // Giữ dấu ngoặc: Chrome mới trả về Promise, React sẽ hiểu nhầm là hàm dọn dẹp và báo lỗi khi đóng form.
    formRef.current?.scrollIntoView({ block: "center" });
  }, []);

  async function run(action: () => Promise<ChangeResult>, failed: string) {
    if (busy) return;
    setMessage(undefined);
    setBusy(true);
    const result = await action().catch((): ChangeResult => ({ ok: false }));
    setBusy(false);
    if (result.ok) return onClose(result.gone ? "Khoản này không còn nữa." : undefined);
    setErrors(result.fieldErrors ?? {});
    if (!result.fieldErrors) setMessage(failed);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const input = { id: expense.id, ...draft };
    const checked = validateExpense(input);
    setErrors(checked.ok ? {} : checked.fieldErrors);
    if (checked.ok) void run(() => updateExpense(input), "Chưa lưu được. Nội dung vẫn còn trên form, bấm Lưu để thử lại.");
  }

  return (
    <form
      ref={formRef}
      onSubmit={submit}
      noValidate
      className="flex flex-col gap-3 rounded-[14px] border border-line bg-white p-3.5"
    >
      <h2 className="font-bold">Sửa khoản chi</h2>
      <ExpenseFields
        draft={draft}
        onChange={(patch) => setDraft((current) => ({ ...current, ...patch }))}
        errors={errors}
        categories={categories}
        readOnly={busy}
      />
      <FieldError>{message}</FieldError>
      <div className="grid grid-cols-2 gap-2">
        <Button type="submit" icon="save" disabled={busy}>
          Lưu
        </Button>
        <Button variant="secondary" icon="close" disabled={busy} onClick={() => onClose()}>
          Huỷ
        </Button>
      </div>
      {confirming ? (
        <div role="alertdialog" aria-label="Xác nhận xoá" className="flex flex-col gap-2.5">
          <strong className="wrap-anywhere">Xoá “{expense.description}”? Không khôi phục được.</strong>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="danger"
              icon="trash"
              disabled={busy}
              onClick={() => run(() => deleteExpense(expense.id), "Chưa xoá được. Kiểm tra mạng rồi thử lại.")}
            >
              Xoá
            </Button>
            <Button variant="secondary" icon="back" disabled={busy} onClick={() => setConfirming(false)}>
              Giữ lại
            </Button>
          </div>
        </div>
      ) : (
        <Button variant="danger" icon="trash" disabled={busy} onClick={() => setConfirming(true)}>
          Xoá khoản này
        </Button>
      )}
    </form>
  );
}
