import { describe, expect, it } from "vitest";
import { ARROW_OPACITY, palettes } from "./palettes";

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Contrast ratio as defined by WCAG: 1 is identical, 21 is black on white. */
function contrast(a: string, b: string): number {
  const [hi, lo] = [a, b]
    .map((hex) => {
      const [r, g, bl] = rgb(hex).map((v) => {
        const c = v / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      }) as [number, number, number];
      return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
    })
    .sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const blend = (top: string, under: string, alpha: number) =>
  "#" + rgb(top).map((v, i) => Math.round(v * alpha + rgb(under)[i]! * (1 - alpha)).toString(16).padStart(2, "0")).join("");

/** Straight-line distance in RGB, enough to tell whether two highlights look different. */
const distance = (a: string, b: string) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]!));

it("has a different id for each palette", () => {
  expect(new Set(palettes.map((p) => p.id)).size).toBe(palettes.length);
});

describe.each(palettes)("$name is easy to read", ({ light, dark, board }) => {
  it.each([["light", light], ["dark", dark]] as const)("in %s", (_, c) => {
    for (const [where, back] of [["background", c.bg], ["card", c.surface]] as const) {
      expect(contrast(c.ink, back), `text on ${where}`).toBeGreaterThanOrEqual(12);
      expect(contrast(c.muted, back), `quiet text on ${where}`).toBeGreaterThanOrEqual(6);
      expect(contrast(c.accent, back), `accent on ${where}`).toBeGreaterThanOrEqual(6);
      expect(contrast(c.good, back), `success text on ${where}`).toBeGreaterThanOrEqual(6);
      expect(contrast(c.bad, back), `mistake text on ${where}`).toBeGreaterThanOrEqual(6);
    }
    expect(contrast(c.onAccent, c.accent), "text on main buttons").toBeGreaterThanOrEqual(7);
  });

  it("on the board", () => {
    const squares = { light: board.light, dark: board.dark, last: board.lastMove, selected: board.selected, hint: board.hint };
    for (const [name, square] of Object.entries(squares)) {
      expect(contrast("#000000", square), `black pieces and outlines on ${name}`).toBeGreaterThanOrEqual(7);
      expect(contrast(board.ink, square), `letters on ${name}`).toBeGreaterThanOrEqual(5);
      expect(contrast(blend(board.arrow, square, ARROW_OPACITY), square), `arrow on ${name}`).toBeGreaterThanOrEqual(3);
    }
    expect(contrast("#ffffff", board.dark), "white pieces on dark squares").toBeGreaterThanOrEqual(2.2);
    expect(contrast(board.light, board.dark), "light against dark squares").toBeGreaterThanOrEqual(1.9);
    const names = Object.keys(squares) as (keyof typeof squares)[];
    for (const a of names) {
      for (const b of names) if (a < b) expect(distance(squares[a], squares[b]), `${a} against ${b}`).toBeGreaterThanOrEqual(60);
    }
  });
});
