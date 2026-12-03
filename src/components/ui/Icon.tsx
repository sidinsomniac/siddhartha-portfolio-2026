// One drawn icon set (24px grid, 2px round stroke) instead of unicode glyphs.
const PATHS = {
  pen: "M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4",
  check: "M5 12.5l4.5 4.5L19 7.5",
  code: "M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14",
  release: "M4 12h13M13 7l5 5-5 5M20 5v14",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  spark: "M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z",
  arrowDown: "M12 5v14M5 12l7 7 7-7",
  arrowRight: "M5 12h14M13 6l6 6-6 6",
  external: "M7 17L17 7M9 7h8v8",
  download: "M12 3v12M7 10l5 5 5-5M5 21h14",
  play: "M8 5v14l11-7z",
  pause: "M8 5v14M16 5v14",
  close: "M6 6l12 12M18 6L6 18",
  menu: "M4 7h16M4 12h16M4 17h16",
  star: "M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z",
} as const;

export type IconName = keyof typeof PATHS;

/** Content glyphs (schema `Glyph`) mapped onto the drawn set. */
export const GLYPH_ICON: Record<string, IconName> = {
  "✎": "pen",
  "✓": "check",
  "</>": "code",
  "⟶": "release",
  "▦": "grid",
  "✦": "spark",
};

export function Icon({ name, size = 20, className }: { name: IconName; size?: number; className?: string }) {
  const filled = name === "play" || name === "star";
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke={filled ? "none" : "currentColor"}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
