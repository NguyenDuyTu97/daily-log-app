const PATHS = {
  plus: "M12 5v14 M5 12h14",
  calendar: "M4 6h16v14H4z M4 10h16 M8 3v5 M16 3v5",
  chart: "M5 20V11 M12 20V4 M19 20v-6",
  menu: "M4 7h16 M4 12h16 M4 17h16",
};

export type IconName = keyof typeof PATHS;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="flex-none"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
