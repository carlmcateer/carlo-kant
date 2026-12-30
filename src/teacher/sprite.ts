/** Carlo Kant, drawn as a 24 by 24 grid. Each letter is a colour in `inks`. A dot is empty. */
const base = [
  "........KKK..KKK........",
  ".....KKKKKKKKKKKKKK.....",
  "....KKkkKKKkkKKKkkKK....",
  "...KKkKKKKkKKKKkKKKKK...",
  "...KKKKKKKKKKKKKKKKKK...",
  "..KKkkKKKkkKKKkkKKkkKK..",
  "..KkKKKKkKKKKkKKKkKKKK..",
  "..KKKKKKKKKKKKKKKKKKKK..",
  "...KKkKKKSKKKKSKKKkKK...",
  "..KKkKKSSSSKKSSSSKKkKK..",
  "..KKKKSSSSSSSSSSSSKKKK..",
  "..KkKKSSSSSSSSSSSSKKkK..",
  "...KKsSSSSSSSSSSSSsKK...",
  "..KKKsSSSSSSSSSSSSsKKK..",
  "..KKKKSSSSSssSSSSSKKKK..",
  "...KKKSPPSSSSSSPPSKKK...",
  "....KKSSSSSSSSSSSSKK....",
  ".......SSSSSSSSSS.......",
  "........SSSSSSSS........",
  ".........ssssss.........",
  "......CCCLssssLCCC......",
  "....CCCCCLLssLLCCCCC....",
  "...CCCCcCCLLLLCCcCCCC...",
  "..CCCCCcCCCLLCCCcCCCCC..",
];

export const inks: Record<string, string> = {
  K: "#17141c",
  k: "#4a4358",
  S: "#dca273",
  s: "#b87a4e",
  P: "#cf8060",
  W: "#ffffff",
  M: "#7a2a26",
  C: "var(--board-arrow)",
  c: "#00000055",
  L: "#ffffff",
};

/** A pixel: column, row, colour. */
type Pixel = [x: number, y: number, ink: string];

const both = (...left: Pixel[]): Pixel[] => [...left, ...left.map(([x, y, ink]): Pixel => [23 - x, y, ink])];
const row = (from: number, to: number, y: number, ink: string): Pixel[] =>
  Array.from({ length: to - from + 1 }, (_, i) => [from + i, y, ink]);

const openEyes: Pixel[] = [
  ...both([8, 12, "K"], [9, 12, "K"], [8, 13, "K"], [9, 13, "K"]),
  [8, 12, "W"],
  [14, 12, "W"],
];
const closedEyes: Pixel[] = both([8, 13, "K"], [9, 13, "K"]);
const smilingEyes: Pixel[] = both([7, 13, "K"], [8, 12, "K"], [9, 12, "K"], [10, 13, "K"]);
const brows = (y: number): Pixel[] => both([8, y, "K"], [9, y, "K"]);
const smile: Pixel[] = [...row(10, 13, 16, "M"), [9, 15, "M"], [14, 15, "M"]];

export type Mood = "calm" | "happy" | "oops" | "think";

export const faces: Record<Mood, { eyes: Pixel[]; mouth: Pixel[] }> = {
  calm: { eyes: [...openEyes, ...brows(10)], mouth: smile },
  happy: { eyes: [...smilingEyes, ...brows(10)], mouth: [...row(9, 14, 15, "W"), ...row(10, 13, 16, "M")] },
  oops: { eyes: [...openEyes, [7, 10, "K"], [8, 9, "K"], [15, 9, "K"], [16, 10, "K"]], mouth: [...row(11, 12, 16, "M"), ...row(11, 12, 17, "M")] },
  think: { eyes: [...openEyes, ...row(8, 9, 10, "K"), ...row(14, 15, 9, "K")], mouth: [...row(11, 13, 16, "M"), [14, 15, "M"]] },
};
export const blink = closedEyes;
/** Drawn over the mouth while he talks. */
export const talk: Pixel[] = [...row(9, 14, 15, "S"), ...row(10, 13, 16, "S"), ...row(11, 12, 15, "M"), ...row(10, 13, 16, "M")];

/** One SVG path per colour, so the whole portrait is a handful of shapes. */
export function toPaths(pixels: Pixel[]): { ink: string; d: string }[] {
  const paths = new Map<string, string>();
  for (const [x, y, ink] of pixels) paths.set(ink, `${paths.get(ink) ?? ""}M${x} ${y}h1v1h-1z`);
  return [...paths].map(([ink, d]) => ({ ink: inks[ink]!, d }));
}

const grid = (letters: string[]): Pixel[] =>
  letters.flatMap((line, y) => [...line].flatMap((ink, x): Pixel[] => (ink === "." ? [] : [[x, y, ink]])));

// The jacket sits under its creases.
export const body = toPaths([...grid(base).map(([x, y, ink]): Pixel => [x, y, ink === "c" ? "C" : ink]), ...grid(base).filter(([, , ink]) => ink === "c")]);
