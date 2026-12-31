"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/button";
import { FieldError } from "@/components/field-error";
import type { Category } from "@/features/categories/queries";
import { formatDate } from "@/lib/dates";
import { newId } from "@/lib/id";
import { useHydrated } from "@/lib/use-hydrated";
import { loadDay, saveExpense, type SaveResult } from "./actions";
import { DayList, type DayState } from "./day-list";
import { ExpenseFields, type Draft } from "./expense-fields";
import type { Expense } from "./queries";
import { validateExpense, type ExpenseErrors } from "./validation";

const SAVE_FAILED = "Chưa lưu được. Nội dung vẫn còn trên form, bấm Lưu để thử lại.";
const toState = (rows: Expense[] | null): DayState => (rows ? { status: "ready", rows } : { status: "error" });

type Props = { today: string; categories: Category[]; initialDay: Expense[] | null };

export function EntryScreen({ today, categories, initialDay }: Props) {
  const [draft, setDraft] = useState<Draft>({
    spentOn: today,
    dayPart: null,
    description: "",
    amount: "",
    categoryId: null,
  });
  const [errors, setErrors] = useState<ExpenseErrors>({});
  const [message, setMessage] = useState<string>();
  const [saving, setSaving] = useState(false);

  // Ngày của danh sách bên dưới; khác ô ngày khi ô ngày bị xoá trống.
  const [listDate, setListDate] = useState(today);
  const [day, setDay] = useState<DayState>(() => toState(initialDay));
  const latestDate = useRef(today);

  // Trang hiện ra trước khi React chạy. Khoá form tới lúc đó, nếu không ô hiện một đằng mà lưu một nẻo.
  const ready = useHydrated();
  const descriptionRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ready) descriptionRef.current?.focus();
  }, [ready]);

  // Giữ nguyên tới khi lưu được, để thử lại không tạo khoản trùng (F1.8).
  const expenseId = useRef<string>(null);
  const savingRef = useRef(false);

  async function showDay(next: string) {
    latestDate.current = next;
    setListDate(next);
    setDay({ status: "loading" });
    const rows = await loadDay(next).catch(() => null);
    // Đổi ngày liên tiếp thì chỉ hiện kết quả của ngày chọn sau cùng.
    if (latestDate.current === next) setDay(toState(rows));
  }

  function change(patch: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...patch }));
    if (patch.spentOn) void showDay(patch.spentOn);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (savingRef.current) return;

    expenseId.current ??= newId();
    const input = { id: expenseId.current, ...draft };
    const checked = validateExpense(input);
    setErrors(checked.ok ? {} : checked.fieldErrors);
    setMessage(undefined);
    if (!checked.ok) return;

    savingRef.current = true;
    setSaving(true);
    const result = await saveExpense(input).catch((): SaveResult => ({ ok: false }));
    savingRef.current = false;
    setSaving(false);

    if (!result.ok) {
      setErrors(result.fieldErrors ?? {});
      if (!result.fieldErrors) setMessage(SAVE_FAILED);
      return;
    }
    expenseId.current = null;
    change({ description: "", amount: "" });
    descriptionRef.current?.focus();
    if (latestDate.current === input.spentOn) setDay(toState(result.day));
  }

  return (
    <>
      <form onSubmit={submit} noValidate>
        <fieldset disabled={!ready} className="flex min-w-0 flex-col gap-3">
          <ExpenseFields
            draft={draft}
            onChange={change}
            errors={errors}
            categories={categories}
            readOnly={saving}
            descriptionRef={descriptionRef}
          />
          <FieldError>{message}</FieldError>
          <Button type="submit" icon="save" disabled={saving}>
            {saving ? "Đang lưu…" : "Lưu"}
          </Button>
        </fieldset>
      </form>
      <DayList
        title={listDate === today ? `Hôm nay, ${formatDate(listDate).slice(0, 5)}` : `Ngày ${formatDate(listDate)}`}
        day={day}
        categories={categories}
        onRetry={() => showDay(listDate)}
      />
    </>
  );
}
