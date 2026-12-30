import { describe, expect, it } from "vitest";
import { openings } from ".";
import { replayLine } from "../chess/positions";

const lines = openings.flatMap((opening) => opening.lines);

describe("opening data", () => {
  it("has the 3 openings and 11 lines", () => {
    expect(openings.map((o) => [o.id, o.side, o.lines.length])).toEqual([
      ["italian", "white", 3],
      ["caro-kann", "black", 4],
      ["kings-indian", "black", 4],
    ]);
  });

  it("uses each opening id and line id once", () => {
    const ids = [...openings, ...lines].map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("describes every opening", () => {
    for (const opening of openings) expect(opening.summary.trim(), opening.id).not.toBe("");
  });

  describe.each(lines)("$id", (line) => {
    it("replays with no illegal moves, in standard notation", () => {
      expect(replayLine(line).map((step) => step.san)).toEqual(line.moves.map((move) => move.san));
    });

    it("has a note for every move and a plan for afterwards", () => {
      expect(line.moves.length).toBeGreaterThan(0);
      for (const [i, move] of line.moves.entries()) {
        expect(move.note.trim(), `move ${i + 1}, ${move.san}`).not.toBe("");
      }
      expect(line.planAfter.trim()).not.toBe("");
    });
  });
});
