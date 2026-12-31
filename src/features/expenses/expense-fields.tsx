import { ChipGroup } from "@/components/chip-group";
import { FieldError } from "@/components/field-error";
import { MoneyField } from "@/components/money-field";
import { TextField } from "@/components/text-field";
import { categoryIconPath } from "@/features/categories/category-icon";
import type { Category } from "@/features/categories/queries";
import { DAY_PART_OPTIONS } from "./day-part-options";
import { MAX_DESCRIPTION, type ExpenseErrors, type ExpenseInput } from "./validation";

export type Draft = Omit<ExpenseInput, "id">;

type Props = {
  draft: Draft;
  onChange: (patch: Partial<Draft>) => void;
  errors: ExpenseErrors;
  categories: Category[];
  readOnly: boolean;
  descriptionRef?: React.Ref<HTMLInputElement>;
};

/** Các ô của một khoản chi, dùng chung cho màn nhập và màn sửa. */
export function ExpenseFields({ draft, onChange, errors, categories, readOnly, descriptionRef }: Props) {
  return (
    <>
      <TextField
        label="Ngày"
        type="date"
        value={draft.spentOn}
        onChange={(event) => onChange({ spentOn: event.target.value })}
        error={errors.spentOn}
        readOnly={readOnly}
      />
      <ChipGroup
        label="Buổi, không bắt buộc"
        options={DAY_PART_OPTIONS}
        value={draft.dayPart}
        onPick={(part) => onChange({ dayPart: part === draft.dayPart ? null : part })}
      />
      <TextField
        ref={descriptionRef}
        label="Nội dung"
        placeholder="Ví dụ: bún bò"
        autoComplete="off"
        enterKeyHint="next"
        maxLength={MAX_DESCRIPTION}
        value={draft.description}
        onChange={(event) => onChange({ description: event.target.value })}
        error={errors.description}
        readOnly={readOnly}
      />
      <MoneyField
        label="Số tiền (nghìn đồng)"
        large
        value={draft.amount}
        onChange={(amount) => onChange({ amount })}
        error={errors.amount}
        readOnly={readOnly}
      />
      <ChipGroup
        label="Danh mục"
        options={categories.map(({ id, name, icon }) => ({ value: id, label: name, icon: categoryIconPath(icon) }))}
        value={draft.categoryId}
        onPick={(categoryId) => onChange({ categoryId })}
      />
      <FieldError>{errors.categoryId}</FieldError>
    </>
  );
}
