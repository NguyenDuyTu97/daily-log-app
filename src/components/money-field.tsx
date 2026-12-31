import { formatMoney, keepAmountChars, parseThousands } from "@/lib/money";
import { TextField } from "./text-field";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  large?: boolean;
  readOnly?: boolean;
};

/** Ô tiền gõ theo nghìn đồng, hiện số đầy đủ ngay dưới ô (F1.5). */
export function MoneyField({ value, onChange, ...props }: Props) {
  const amount = parseThousands(value);
  const wrong = value.trim() !== "" && amount === null;

  return (
    <div className="flex flex-col gap-1.5">
      <TextField
        inputMode="decimal"
        autoComplete="off"
        placeholder="45"
        value={value}
        onChange={(event) => onChange(keepAmountChars(event.target.value))}
        {...props}
      />
      <p aria-live="polite" className={`text-sm ${wrong ? "text-danger" : "text-muted"}`}>
        {amount !== null ? `= ${formatMoney(amount)}` : wrong ? "Số tiền chưa đúng" : "Đơn vị: nghìn đồng"}
      </p>
    </div>
  );
}
