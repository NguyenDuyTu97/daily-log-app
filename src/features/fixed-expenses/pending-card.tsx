"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/button";
import { FieldError } from "@/components/field-error";
import { MoneyField } from "@/components/money-field";
import { TextField } from "@/components/text-field";
import { newId } from "@/lib/id";
import { toThousandsInput } from "@/lib/money";
import { confirmFixedExpense, skipFixedExpense, type FixedResult } from "./actions";
import type { PendingFixedExpense } from "./queries";
import { useFixedAction } from "./use-fixed-action";

type Props = {
  item: PendingFixedExpense;
  category?: string;
  month: string;
  today: string;
  onNotice: (notice?: string) => void;
};

/** Một mẫu chưa ghi trong tháng: sửa ngày, số tiền rồi xác nhận, hoặc bỏ qua (F3.3, F3.5). */
export function PendingCard({ item, category, month, today, onNotice }: Props) {
  const [spentOn, setSpentOn] = useState(today);
  const [amount, setAmount] = useState(() => toThousandsInput(item.amount));
  const [error, setError] = useState<string>();
  const { busy, run } = useFixedAction();
  const expenseId = useRef<string>(null);

  async function submit(action: () => Promise<FixedResult>) {
    setError(undefined);
    onNotice(undefined);
    const result = await run(action);
    if (result.ok) onNotice(result.notice);
    else setError(result.error);
  }

  function confirm() {
    const id = (expenseId.current ??= newId());
    void submit(() => confirmFixedExpense({ expenseId: id, templateId: item.id, month, spentOn, amount }));
  }

  return (
    <li className="flex flex-col gap-2.5 rounded-[14px] border border-line bg-white p-3.5">
      <div className="wrap-anywhere">
        <div className="font-semibold">{item.description}</div>
        <div className="text-sm text-muted">{category}</div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <TextField
          label="Ngày"
          type="date"
          value={spentOn}
          onChange={(event) => setSpentOn(event.target.value)}
          readOnly={busy}
        />
        <MoneyField label="Nghìn đồng" hideHint value={amount} onChange={setAmount} readOnly={busy} />
      </div>
      <FieldError>{error}</FieldError>
      <div className="flex flex-wrap gap-2 *:grow">
        <Button icon="check" disabled={busy} onClick={confirm}>
          Xác nhận ghi
        </Button>
        <Button
          variant="secondary"
          icon="skip"
          disabled={busy}
          onClick={() => submit(() => skipFixedExpense(item.id, month))}
        >
          Bỏ qua tháng này
        </Button>
      </div>
    </li>
  );
}
