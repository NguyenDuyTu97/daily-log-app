"use client";

import { useState } from "react";
import { Card } from "@/components/card";
import { FieldError } from "@/components/field-error";
import type { Category } from "@/features/categories/queries";
import { formatMoney } from "@/lib/money";
import { ExpenseEditor } from "./expense-editor";
import { ExpenseSummary } from "./expense-summary";
import type { Expense } from "./queries";

type Props = { date: string; rows: Expense[]; categories: Category[] };

/** Chi tiết một ngày: chạm vào khoản để sửa hoặc xoá (F2.3–F2.6). */
export function DayScreen({ date, rows, categories }: Props) {
  const [editing, setEditing] = useState<Expense | null>(null);
  const [notice, setNotice] = useState<string>();

  function open(expense: Expense) {
    setNotice(undefined);
    setEditing(expense);
  }

  function close(message?: string) {
    setEditing(null);
    setNotice(message);
  }

  return (
    <>
      <FieldError>{notice}</FieldError>
      {editing && (
        <ExpenseEditor key={editing.id} expense={editing} date={date} categories={categories} onClose={close} />
      )}
      {rows.length === 0 ? (
        <Card>Ngày này không còn khoản nào.</Card>
      ) : (
        <>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-muted">Tổng trong ngày</span>
            <strong data-testid="day-total" className="text-xl">
              {formatMoney(rows.reduce((sum, row) => sum + row.amount, 0))}
            </strong>
          </div>
          <ul className="rounded-[14px] border border-line bg-white px-3.5 py-1">
            {rows.map((row) => (
              <li key={row.id} className="border-b border-line last:border-0">
                <button type="button" onClick={() => open(row)} className="min-h-14 w-full cursor-pointer py-2.5 text-left">
                  <ExpenseSummary expense={row} categories={categories} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
