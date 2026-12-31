import { Button } from "./button";

type Props = { name: string; busy: boolean; onConfirm: () => void; onCancel: () => void };

export function ConfirmDelete({ name, busy, onConfirm, onCancel }: Props) {
  return (
    <div role="alertdialog" aria-label="Xác nhận xoá" className="flex flex-col gap-2.5">
      <strong className="wrap-anywhere">Xoá “{name}”? Không khôi phục được.</strong>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="danger" icon="trash" disabled={busy} onClick={onConfirm}>
          Xoá
        </Button>
        <Button variant="secondary" icon="back" disabled={busy} onClick={onCancel}>
          Giữ lại
        </Button>
      </div>
    </div>
  );
}
