import { useId } from "react";
import { FieldError } from "./field-error";

type Props = Omit<React.ComponentProps<"input">, "className"> & { label: string; error?: string; large?: boolean };

export function TextField({ label, error, large, ...props }: Props) {
  const errorId = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex flex-col gap-1.5 text-sm text-muted">
        {label}
        <input
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          className={`min-h-12 w-full rounded-[10px] border border-field bg-white px-3 text-ink ${
            large ? "text-2xl font-bold" : "text-base"
          }`}
          {...props}
        />
      </label>
      <FieldError id={errorId}>{error}</FieldError>
    </div>
  );
}
