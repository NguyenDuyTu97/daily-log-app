import { ICON_PATHS } from "@/components/icon";
import { DAY_PARTS, type DayPart } from "./validation";

export const DAY_PART_OPTIONS = (Object.keys(DAY_PARTS) as DayPart[]).map((part) => ({
  value: part,
  label: DAY_PARTS[part],
  icon: ICON_PATHS[part],
}));
