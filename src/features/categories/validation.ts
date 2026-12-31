export const MAX_NAME = 50;

/** Dùng chung cho form và server. */
export function validateName(input: string): { ok: true; name: string } | { ok: false; error: string } {
  const name = input.trim().normalize("NFC");
  if (!name) return { ok: false, error: "Nhập tên danh mục." };
  if (name.length > MAX_NAME) return { ok: false, error: `Tên danh mục tối đa ${MAX_NAME} ký tự.` };
  return { ok: true, name };
}
