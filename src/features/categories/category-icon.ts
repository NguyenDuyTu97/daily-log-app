import { ICON_PATHS } from "@/components/icon";

/** Hình theo cột icon của danh mục. Danh mục tự thêm dùng chung hình "default". */
const PATHS: Record<string, string> = {
  home: "M3 11l9-7 9 7v9H3z",
  food: "M7 3v18 M4 3v5a3 3 0 0 0 6 0V3 M17 21V3c-3 2-4 6-3 10h3",
  send: "M21 3L3 10l7 3 3 7z",
  power: "M13 2L5 14h6l-1 8 9-13h-6z",
  wifi: "M2 9a15 15 0 0 1 20 0 M5.5 13a10 10 0 0 1 13 0 M9 16.5a5 5 0 0 1 6 0 M12 20h.01",
  team: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M3 20a6 6 0 0 1 12 0 M16 4a3.5 3.5 0 0 1 0 7 M18 14a6 6 0 0 1 3 6",
  chip: "M7 7h10v10H7z M10 3v4 M14 3v4 M10 17v4 M14 17v4 M3 10h4 M3 14h4 M17 10h4 M17 14h4",
  other: "M5 12h.01 M12 12h.01 M19 12h.01",
};

export const categoryIconPath = (icon: string) => PATHS[icon] ?? ICON_PATHS.tag;
