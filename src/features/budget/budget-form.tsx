"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { MoneyField } from "@/components/money-field";
import type { Category } from "@/features/categories/queries";
import { toThousandsInput } from "@/lib/money";
import { useHydrated } from "@/lib/use-hydrated";
import { saveMonthPlan, type PlanResult } from "./actions";
import type { MonthPlan } from "./queries";
import { copyMissing, validatePlan, type PlanInput } from "./validation";

type Props = { month: string; plan: MonthPlan; categories: Category[] };
type Note = { text: string; wrong?: boolean };

const toInput = (amount: number | null | undefined) => (amount ? toThousandsInput(amount) : "");

export function BudgetForm({ month, plan, categories }: Props) {
  const [input, setInput] = useState<PlanInput>(() => ({
    income: toInput(plan.income),
    budgets: Object.fromEntries(categories.map(({ id }) => [id, toInput(plan.budgets[id])])),
  }));
  const [note, setNote] = useState<Note>();
  const [saving, setSaving] = useState(false);
  const ready = useHydrated();

  function change(next: PlanInput, nextNote?: Note) {
    setInput(next);
    setNote(nextNote);
  }

  function copyPrevious() {
    if (Object.keys(plan.previousBudgets).length === 0) return setNote({ text: "Tháng trước chưa đặt ngân sách." });
    change(
      { ...input, budgets: copyMissing(input.budgets, plan.previousBudgets) },
      { text: "Đã điền các danh mục đang trống. Bấm Lưu để ghi." },
    );
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    if (!validatePlan(input).ok) return setNote({ text: "Có số tiền chưa đúng, chưa lưu.", wrong: true });

    setNote(undefined);
    setSaving(true);
    const result = await saveMonthPlan(month, input).catch(
      (): PlanResult => ({ ok: false, error: "Chưa lưu được. Kiểm tra mạng rồi thử lại." }),
    );
    setSaving(false);
    setNote(result.ok ? { text: "Đã lưu." } : { text: result.error, wrong: true });
  }

  return (
    <form onSubmit={submit} noValidate>
      <fieldset disabled={!ready} className="flex min-w-0 flex-col gap-3.5">
        <div className="rounded-[14px] border border-line bg-white p-3.5">
          <MoneyField
            label="Tổng thu nhập (nghìn đồng)"
            placeholder="Chưa nhập"
            hideHint
            large
            value={input.income}
            onChange={(income) => change({ ...input, income })}
            readOnly={saving}
          />
        </div>
        <Button variant="secondary" icon="copy" disabled={saving} onClick={copyPrevious}>
          Chép ngân sách tháng trước
        </Button>
        <div className="flex flex-col gap-3 rounded-[14px] border border-line bg-white p-3.5">
          <h2 className="font-bold">Ngân sách (nghìn đồng)</h2>
          {categories.map(({ id, name }) => (
            <MoneyField
              key={id}
              label={name}
              placeholder="Chưa đặt"
              hideHint
              value={input.budgets[id] ?? ""}
              onChange={(text) => change({ ...input, budgets: { ...input.budgets, [id]: text } })}
              readOnly={saving}
            />
          ))}
        </div>
        <p role="status" className={`text-sm font-semibold ${note?.wrong ? "text-danger" : "text-primary"}`}>
          {note?.text}
        </p>
        <Button type="submit" icon="save" disabled={saving}>
          {saving ? "Đang lưu…" : "Lưu"}
        </Button>
      </fieldset>
    </form>
  );
}
