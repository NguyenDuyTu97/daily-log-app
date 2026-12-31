type Props = React.ComponentProps<"input"> & { label: string };

export function TextField({ label, ...props }: Props) {
  return (
    <label className="flex flex-col gap-1.5 text-sm text-muted">
      {label}
      <input
        className="min-h-12 w-full rounded-[10px] border border-field bg-white px-3 text-base text-ink"
        {...props}
      />
    </label>
  );
}
