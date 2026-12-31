import { IconPath } from "./icon";

type Props<T extends string> = {
  label: string;
  options: { value: T; label: string; icon: string }[];
  value: T | null;
  onPick: (value: T) => void;
};

export function ChipGroup<T extends string>({ label, options, value, onPick }: Props<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const on = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(option.value)}
            className={`flex min-h-11 max-w-full cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-left text-[15px] ${
              on ? "border-primary bg-primary font-semibold text-white" : "border-field bg-white text-ink"
            }`}
          >
            <IconPath d={option.icon} />
            <span className="min-w-0 wrap-anywhere">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
