const PATHS = {
  plus: "M12 5v14 M5 12h14",
  calendar: "M4 6h16v14H4z M4 10h16 M8 3v5 M16 3v5",
  chart: "M5 20V11 M12 20V4 M19 20v-6",
  menu: "M4 7h16 M4 12h16 M4 17h16",
  save: "M5 4h11l3 3v13H5z M8 4v5h7V4 M8 20v-6h8v6",
  back: "M9 7l-5 5 5 5 M4 12h16",
  mail: "M3 6h18v12H3z M3 7l9 7 9-7",
  key: "M8 15a4 4 0 1 1 0-8 4 4 0 0 1 0 8z M12 11h9 M18 11v4",
  signIn: "M14 4h6v16h-6 M4 12h11 M11 8l4 4-4 4",
  signOut: "M10 4H4v16h6 M9 12h11 M16 8l4 4-4 4",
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
