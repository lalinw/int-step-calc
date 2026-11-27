import { createTheme, type MantineColorsTuple } from "@mantine/core";
import type { MessageKey } from "./i18n";

/*
 * Pastel accent palettes. Each is built around its shade 6 (the Save button color): shades 0-5 are
 * mid-tone pastel tints with the same hue and saturation (the bars use 1-5);
 * shades 6-9 are deeper versions that carry text, tuned for readability (WCAG AA, 4.5:1):
 *   shade 6 (buttons, highlighted text in light mode) is 4.6-4.7:1 against white;
 *   shade 4 (highlighted text in dark mode) is 5.6-8.3:1 against the dark card.
 */
const sky: MantineColorsTuple = ["#ecf3f9", "#d1e2f0", "#bad3e8", "#a3c5e1", "#88b4d8", "#6da3cf", "#3978ac", "#2f638d", "#265073", "#1d3d58"];
const sage: MantineColorsTuple = ["#eef6f1", "#d7eade", "#c2e0cd", "#aed5bd", "#97c9a9", "#7fbd96", "#428059", "#346546", "#284e36", "#1c3626"];
// Red that deepens into burgundy: red pastels (0-5), true red (6), burgundy (7-9).
// Named "crimson" so it doesn't replace Mantine's built-in "red" (used by the Delete button).
const crimson: MantineColorsTuple = ["#f9edec", "#f0d3d0", "#e9bdb9", "#e2a6a2", "#d98c87", "#d0726c", "#c44d45", "#ab363e", "#8e2f3f", "#75293c"];
const lavender: MantineColorsTuple = ["#f1edf7", "#ddd4ed", "#ccbfe3", "#bbaada", "#a791cf", "#9478c5", "#8464bc", "#6e4bad", "#5e4094", "#4e357b"];
// Yellow that warms as it darkens: yellow pastels (0-3), orange pastels (4-5), burnt orange to brown (6-9);
// its pastels take their saturation from the burnt-orange shade 6.
const amber: MantineColorsTuple = ["#faf8ea", "#f3eccd", "#eedfb5", "#e8ce9c", "#e1b57f", "#da9a62", "#ab6128", "#824d29", "#623b25", "#492d1f"];

/** Accent colors in the color menu, in order; the first is the default. */
export const ACCENTS = [
  { key: "sky", label: "colorBlue" },
  { key: "sage", label: "colorGreen" },
  { key: "crimson", label: "colorRed" },
  { key: "lavender", label: "colorPurple" },
  { key: "amber", label: "colorAmber" },
] as const satisfies readonly { key: string; label: MessageKey }[];

export type Accent = (typeof ACCENTS)[number]["key"];

/**
 * Highlight for a hovered bar segment: a mid-tone pastel on the opposite side of the color wheel
 * from the accent (hue + 180°), so it stands out from every shade of the accent's bars.
 */
export const COMPLEMENTS: Record<Accent, string> = {
  sky: "#e3a77c", // blue → peach orange
  sage: "#d58fb9", // green → pink
  crimson: "#79c3c2", // red → teal
  lavender: "#b9cf84", // purple → yellow-green
  amber: "#83abd9", // yellow/orange → blue
};
export const DEFAULT_ACCENT: Accent = "sky";
export const isAccent = (v: unknown): v is Accent => ACCENTS.some((a) => a.key === v);

// Fonts are loaded in app/layout.tsx: Plus Jakarta Sans (--font-app) for Latin text, Noto Sans Thai
// (--font-thai) for Thai letters, then system fonts.
const fontFamily = "var(--font-app), var(--font-thai), system-ui, -apple-system, 'Segoe UI', sans-serif";

/** Theme with the chosen accent as Mantine's primary color. */
export const buildTheme = (accent: Accent) =>
  createTheme({
    primaryColor: accent,
    primaryShade: 6,
    // Pick black or white text on filled buttons and badges, whichever reads better on that shade.
    autoContrast: true,
    colors: { sky, sage, crimson, lavender, amber },
    fontFamily,
    headings: { fontFamily, fontWeight: "700" },
  });

/** CSS variable for a shade (0-9) of the current accent color. */
export const accentShade = (shade: number) => `var(--mantine-primary-color-${shade})`;
