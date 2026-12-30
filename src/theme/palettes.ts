/** Colours for text and controls. Each palette has a light and a dark set. */
export type Scheme = {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  line: string;
  accent: string;
  onAccent: string;
  good: string;
  bad: string;
};

export type BoardColours = {
  light: string;
  dark: string;
  /** The letters and numbers on the edge of the board. */
  ink: string;
  lastMove: string;
  selected: string;
  hint: string;
  arrow: string;
};

export type Palette = { id: string; name: string; light: Scheme; dark: Scheme; board: BoardColours };

/** How solid the arrow is, so that the piece under it stays visible. */
export const ARROW_OPACITY = 0.8;

const light = { surface: "#ffffff", onAccent: "#ffffff", good: "#17653f", bad: "#a3281a" };
const dark = { good: "#86d3ad", bad: "#ffa294" };

// palettes.test.ts checks every colour here for contrast. Run "npm test" after a change.
export const palettes: Palette[] = [
  {
    id: "forest",
    name: "Forest",
    light: { ...light, bg: "#f4f5f1", ink: "#1b211e", muted: "#535d57", line: "#d3d9d2", accent: "#23614a" },
    dark: { ...dark, bg: "#141816", surface: "#1f2522", ink: "#eef2ed", muted: "#aab5ae", line: "#38413c", accent: "#86cfae", onAccent: "#0d2018" },
    board: { light: "#ecefe2", dark: "#8bab94", ink: "#1f2b24", lastMove: "#e2c95f", selected: "#8dbcf0", hint: "#f28d64", arrow: "#123c9c" },
  },
  {
    id: "ocean",
    name: "Ocean",
    light: { ...light, bg: "#f0f5f9", ink: "#13202b", muted: "#4b5c6b", line: "#ccd8e2", accent: "#0b5a89" },
    dark: { ...dark, bg: "#0e161f", surface: "#182430", ink: "#e9f1f7", muted: "#a3b4c2", line: "#31414f", accent: "#7fcbf5", onAccent: "#05202f" },
    board: { light: "#e8f0f6", dark: "#86abc9", ink: "#14283a", lastMove: "#ecd061", selected: "#c3a8f0", hint: "#f28d64", arrow: "#6a1466" },
  },
  {
    id: "amethyst",
    name: "Amethyst",
    light: { ...light, bg: "#f6f3fa", ink: "#211a2c", muted: "#5d5470", line: "#dcd4e6", accent: "#673ba6" },
    dark: { ...dark, bg: "#15111d", surface: "#211a2d", ink: "#f2edf8", muted: "#b6abc6", line: "#3d3350", accent: "#cbaef9", onAccent: "#241040" },
    board: { light: "#f0ebf8", dark: "#ab99cf", ink: "#261c3a", lastMove: "#ecd061", selected: "#86cfe0", hint: "#f28d64", arrow: "#0a3a4a" },
  },
  {
    id: "sunset",
    name: "Sunset",
    light: { ...light, bg: "#fbf4ee", ink: "#2a1c17", muted: "#6b564c", line: "#e8d8cc", accent: "#8c2f63" },
    dark: { ...dark, bg: "#1b1214", surface: "#291c1f", ink: "#f9eee9", muted: "#c5afa8", line: "#4a3539", accent: "#ffa9c6", onAccent: "#3b0a22" },
    board: { light: "#f8eadc", dark: "#d99d78", ink: "#3a2015", lastMove: "#f0dc66", selected: "#9cc4f2", hint: "#6fd0c4", arrow: "#5a1553" },
  },
  {
    id: "walnut",
    name: "Walnut",
    light: { ...light, bg: "#f7f3ec", ink: "#261d14", muted: "#65574a", line: "#e0d6c8", accent: "#74461c" },
    dark: { ...dark, bg: "#17130e", surface: "#241e17", ink: "#f5eee4", muted: "#bfb09e", line: "#433a2f", accent: "#e8bf90", onAccent: "#2e1a06" },
    board: { light: "#f1dcb9", dark: "#c2956b", ink: "#2c1b0d", lastMove: "#d6d465", selected: "#9cc4f2", hint: "#74d0c6", arrow: "#17357e" },
  },
  {
    id: "slate",
    name: "Slate",
    light: { ...light, bg: "#f3f4f6", ink: "#171a1f", muted: "#535a66", line: "#d5d9df", accent: "#2f3b4e" },
    dark: { ...dark, bg: "#111316", surface: "#1c1f24", ink: "#f1f3f5", muted: "#afb5bf", line: "#373c44", accent: "#d5dce8", onAccent: "#171c25" },
    board: { light: "#eff1f4", dark: "#a2abb9", ink: "#1b2029", lastMove: "#ecd061", selected: "#8fc0f7", hint: "#f28d64", arrow: "#123c9c" },
  },
];
