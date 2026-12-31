import { expect, it } from "vitest";
import { courses } from "../data";
import { START_FEN, replayLine } from "./positions";
import { scoreFor, scoreText, scoreWords, whiteShare } from "./evals";

it("finds a position whatever its move counters say", () => {
  expect(scoreFor(START_FEN)).toBeTypeOf("number");
  expect(scoreFor(START_FEN.replace("0 1", "7 30"))).toBe(scoreFor(START_FEN));
  expect(scoreFor("8/8/8/8/8/8/8/K1k5 w - - 0 1")).toBeUndefined();
});

it("keeps the bar full after checkmate", () => {
  const mates = courses.flatMap((o) => o.lines).map((l) => replayLine(l).at(-1)!).filter(({ san }) => san.endsWith("#"));
  expect(mates.length).toBeGreaterThan(0);
  for (const { fen } of mates) expect(Math.abs(scoreFor(fen)!)).toBe(10_000);
});

it("fills the bar towards the better side", () => {
  expect(whiteShare(0)).toBe(0.5);
  expect(whiteShare(100)).toBeGreaterThan(0.55);
  expect(whiteShare(100) + whiteShare(-100)).toBeCloseTo(1);
  expect(whiteShare(10_000)).toBeLessThanOrEqual(1);
});

it.each([
  [0, "0.0", "about level"],
  [-4, "0.0", "about level"],
  [62, "+0.6", "White is a little better"],
  [-150, "-1.5", "Black is clearly better"],
  [400, "+4.0", "White is winning"],
])("describes %i", (score, text, words) => {
  expect(scoreText(score)).toBe(text);
  expect(scoreWords(score)).toBe(words);
});
