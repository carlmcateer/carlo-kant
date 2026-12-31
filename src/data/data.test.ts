import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { courses } from ".";
import { replayLine } from "../chess/positions";

const lines = courses.flatMap((opening) => opening.lines);

describe("opening and tactics data", () => {
  it("has at least a main line in every one", () => {
    for (const opening of courses) expect(opening.lines.length, opening.id).toBeGreaterThan(0);
  });

  it("uses each opening id and line id once", () => {
    const ids = [...courses, ...lines].map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("describes every one", () => {
    for (const opening of courses) expect(opening.summary.trim(), opening.id).not.toBe("");
  });

  describe.each(lines)("$id", (line) => {
    it("replays with no illegal moves, in standard notation", () => {
      expect(replayLine(line).map((step) => step.san)).toEqual(line.moves.map((move) => move.san));
    });

    it("begins on White's move, with a note if that is not the start of a game", () => {
      expect(replayLine(line)[0]!.before.split(" ")[1]).toBe("w");
      if (line.start) expect(line.start.note.trim()).not.toBe("");
    });

    it("names only legal moves as also good, and not the move itself", () => {
      replayLine(line).forEach(({ before, san }, i) => {
        const { alsoGood = [] } = line.moves[i]!;
        expect(alsoGood).not.toContain(san);
        expect(new Chess(before).moves()).toEqual(expect.arrayContaining(alsoGood));
      });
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
