export const ICON_PATHS = {
  plus: "M12 5v14 M5 12h14",
  calendar: "M4 6h16v14H4z M4 10h16 M8 3v5 M16 3v5",
  chart: "M5 20V11 M12 20V4 M19 20v-6",
  menu: "M4 7h16 M4 12h16 M4 17h16",
  previous: "M15 5l-7 7 7 7",
  next: "M9 5l7 7-7 7",
  close: "M6 6l12 12 M18 6L6 18",
  trash: "M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13 M10 11v5 M14 11v5",
  tag: "M3 12V3h9l9 9-9 9z M8 8h.01",
  edit: "M4 20h4L19 9l-4-4L4 16v4z M14 6l4 4",
  copy: "M9 9h11v11H9z M5 15H4V4h11v1",
  wallet: "M3 7h18v13H3z M3 7l13-4v4 M16 13h2",
  check: "M5 12l5 5L20 7",
  skip: "M5 5l9 7-9 7z M18 5v14",
  repeat: "M17 3l4 4-4 4 M3 11V9a2 2 0 0 1 2-2h16 M7 21l-4-4 4-4 M21 13v2a2 2 0 0 1-2 2H3",
  warning: "M12 3L2 20h20z M12 10v4 M12 17h.01",
  retry: "M20 12a8 8 0 1 1-2.3-5.6 M20 4v5h-5",
  morning: "M3 19h18 M7 19a5 5 0 0 1 10 0 M12 6v4 M5 11l2 2 M19 11l-2 2",
  noon: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5L19 19 M19 5l-1.5 1.5 M6.5 17.5L5 19",
  evening: "M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z",
  save: "M5 4h11l3 3v13H5z M8 4v5h7V4 M8 20v-6h8v6",
  back: "M9 7l-5 5 5 5 M4 12h16",
  mail: "M3 6h18v12H3z M3 7l9 7 9-7",
  key: "M8 15a4 4 0 1 1 0-8 4 4 0 0 1 0 8z M12 11h9 M18 11v4",
  signIn: "M14 4h6v16h-6 M4 12h11 M11 8l4 4-4 4",
  signOut: "M10 4H4v16h6 M9 12h11 M16 8l4 4-4 4",
};

export type IconName = keyof typeof ICON_PATHS;

export function Icon({ name }: { name: IconName }) {
  return <IconPath d={ICON_PATHS[name]} />;
}

export function IconPath({ d }: { d: string }) {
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
      <path d={d} />
    </svg>
  );
}
