import { describe, expect, it } from "vitest";
import type { Opening } from "../data/types";
import { book, courses, openings } from "../data";
import { START_FEN, buildBook, hasPiece, toSan } from "../chess/positions";
import { splitChunks } from "./chunks";
import {
  backTarget, createLesson, currentPhase, isDone, isMyTurn, reduce, resumePhase, startPhase,
  type Action, type Lesson, type Session,
} from "./session";

const italian = openings[0]!;
// The first 10 moves, so that these tests do not change when the line is extended.
const line = { ...italian.lines[0]!, moves: italian.lines[0]!.moves.slice(0, 19) };
const lesson = createLesson(line, "white", book);
const lastPhase = lesson.phases.length - 1;

function run(l: Lesson, s: Session, ...actions: Action[]): Session {
  return actions.reduce((state, action) => reduce(l, state, action), s);
}

/** Plays the rest of the phase correctly. */
function finish(l: Lesson, s: Session): Session {
  while (!isDone(l, s)) {
    const watch = currentPhase(l, s).kind === "watch";
    const action: Action = watch
      ? { type: "next" }
      : isMyTurn(l, s) ? { type: "play", san: l.steps[s.ply]!.san } : { type: "opponent" };
    const next = reduce(l, s, action);
    expect(next.ply).toBe(s.ply + 1);
    s = next;
  }
  return s;
}

describe("chunks", () => {
  it("splits as evenly as possible, larger first", () => {
    expect([3, 4, 5, 8, 9, 10, 12].map(splitChunks)).toEqual([
      [3], [4], [3, 2], [4, 4], [3, 3, 3], [4, 3, 3], [4, 4, 4],
    ]);
  });

  it("makes parts of 3 to 4 moves that add up, from 6 moves on", () => {
    for (let count = 6; count <= 40; count++) {
      const parts = splitChunks(count);
      expect(parts.reduce((sum, part) => sum + part, 0)).toBe(count);
      expect(parts.every((part) => part === 3 || part === 4), String(count)).toBe(true);
    }
  });
});

describe("phases", () => {
  it("replays from the start after each part from the second on", () => {
    expect(lesson.phases.map((p) => `${p.chunk}:${p.kind}:${p.from}-${p.to}${p.fullRun ? ":full" : ""}`)).toEqual([
      "0:watch:0-7", "0:guided:0-7", "0:memory:0-7",
      "1:watch:7-13", "1:guided:7-13", "1:memory:7-13", "1:memory:0-13",
      "2:watch:13-19", "2:guided:13-19", "2:memory:13-19", "2:memory:0-19:full",
    ]);
  });

  it("can take every line from the first demo to a clean full run", () => {
    for (const { side, lines } of courses) {
      for (const line of lines) {
        const l = createLesson(line, side, book);
        let s = startPhase(l, 0);
        for (let i = 0; i < l.phases.length - 1; i++) s = reduce(l, finish(l, s), { type: "continue" });
        s = finish(l, s);
        expect(currentPhase(l, s).fullRun, line.id).toBe(true);
        expect(s, line.id).toMatchObject({ ply: line.moves.length, clean: true });
      }
    }
  });

  it("does not continue before the phase is done, or past the last one", () => {
    const start = startPhase(lesson, 1);
    expect(reduce(lesson, start, { type: "continue" })).toBe(start);
    const end = finish(lesson, startPhase(lesson, lastPhase));
    expect(reduce(lesson, end, { type: "continue" })).toBe(end);
  });

  it("resumes after the last finished part", () => {
    expect(resumePhase(lesson, 0, 0)).toBe(0);
    expect(lesson.phases[resumePhase(lesson, 7, 0)]).toMatchObject({ kind: "watch", chunk: 1 });
    expect(lesson.phases[resumePhase(lesson, 13, 0)]).toMatchObject({ kind: "memory", chunk: 1, replay: true });
    expect(resumePhase(lesson, 19, 0)).toBe(lastPhase);
    expect(resumePhase(lesson, 19, 19)).toBe(lastPhase);
    expect(resumePhase(lesson, 99, 0)).toBe(lastPhase);
  });

  it("starts an extended line at the part where the new moves begin", () => {
    for (const { side, lines } of openings) {
      for (const full of lines) {
        const l = createLesson(full, side, book);
        const old = full.moves.length - 8;
        const phase = l.phases[resumePhase(l, old, old)]!;
        expect(phase.kind, full.id).toBe("watch");
        expect(phase.from, full.id).toBeLessThanOrEqual(old);
        expect(phase.to, full.id).toBeGreaterThan(old);
      }
    }
  });
});

describe("playing", () => {
  const start = startPhase(lesson, lastPhase);

  it("makes me play the correct move after a mistake, and the run is no longer clean", () => {
    const wrong = run(lesson, start, { type: "play", san: "d4" });
    expect(wrong).toMatchObject({ ply: 0, clean: false, feedback: { kind: "wrong", played: "d4" } });
    expect(run(lesson, wrong, { type: "play", san: "c4" }, { type: "opponent" }, { type: "hint" })).toEqual(wrong);
    const fixed = run(lesson, wrong, { type: "play", san: "e4" });
    expect(fixed).toMatchObject({ ply: 1, feedback: null, clean: false });
    expect(finish(lesson, fixed).clean).toBe(false);
  });

  it("asks again after an equally good move, without counting a mistake", () => {
    const kingH6 = courses.flatMap((o) => o.lines).find((l) => l.id === "greek-gift-king-h6")!;
    const l = createLesson(kingH6, "white", book);
    const atFork = { ...startPhase(l, l.phases.length - 1), ply: 4 };
    const other = run(l, atFork, { type: "play", san: "Qd3" });
    expect(other).toMatchObject({ ply: 4, clean: true, feedback: { kind: "also-good", played: "Qd3" } });
    expect(run(l, other, { type: "play", san: "Nxf7+" })).toMatchObject({ ply: 5, clean: true, feedback: null });
    expect(run(l, other, { type: "play", san: "a3" })).toMatchObject({ clean: false, feedback: { kind: "wrong" } });
  });

  it("gives two hints, which also stop the run being clean", () => {
    const one = run(lesson, start, { type: "hint" });
    expect(one).toMatchObject({ hint: 1, clean: false });
    expect(run(lesson, one, { type: "hint" }).hint).toBe(2);
    expect(run(lesson, one, { type: "play", san: "e4" })).toMatchObject({ ply: 1, hint: 0, clean: false });
  });

  it("goes back to my previous move without counting it as a mistake", () => {
    expect(backTarget(lesson, start)).toBeNull();
    const s = run(lesson, start, { type: "play", san: "e4" }, { type: "opponent" });
    expect(run(lesson, s, { type: "back" })).toMatchObject({ ply: 0, clean: true });
    const kid = createLesson(openings[2]!.lines[0]!, "black", book);
    const first = run(kid, startPhase(kid, 1), { type: "opponent" });
    expect(isMyTurn(kid, first)).toBe(true);
    expect(backTarget(kid, first)).toBeNull();
  });

  it("does not wipe a mistake by going back, but does by restarting", () => {
    const s = run(lesson, start, { type: "play", san: "d4" }, { type: "play", san: "e4" }, { type: "back" });
    expect(s).toMatchObject({ ply: 0, clean: false });
    expect(run(lesson, s, { type: "restart" })).toEqual(start);
  });

  it("does not count a move from another line as a mistake", () => {
    const move = (san: string) => ({ san, note: "x" });
    const made: Opening = {
      id: "o", name: "O", side: "white", summary: "x",
      lines: [
        { id: "a", name: "A", planAfter: "x", moves: ["e4", "e5", "Nf3"].map(move) },
        { id: "b", name: "B", planAfter: "x", moves: ["e4", "e5", "Bc4"].map(move) },
      ],
    };
    const l = createLesson(made.lines[0]!, "white", buildBook([made]));
    const s = run(l, startPhase(l, 2), { type: "play", san: "e4" }, { type: "opponent" }, { type: "play", san: "Bc4" });
    expect(s).toMatchObject({ ply: 2, clean: true, feedback: { kind: "other-line", source: "B" } });
    expect(run(l, s, { type: "play", san: "Nf3" })).toMatchObject({ ply: 3, clean: true, feedback: null });
  });
});

it("knows whose piece is on a square", () => {
  expect(hasPiece(START_FEN, "white", "e2")).toBe(true);
  expect(hasPiece(START_FEN, "black", "e2")).toBe(false);
  expect(hasPiece(START_FEN, "white", "e4")).toBe(false);
});

it("names the other opening when the move comes from one", () => {
  const s = run(lesson, startPhase(lesson, lastPhase), { type: "play", san: "e4" }, { type: "opponent" }, { type: "play", san: "Nc3" });
  expect(s).toMatchObject({ clean: true, feedback: { kind: "other-line", source: "Vienna Game" } });
});

describe("toSan", () => {
  it("reads legal moves, castling and promotion, and rejects illegal ones", () => {
    const castle = "4k3/8/8/8/8/8/8/4K2R w K - 0 1";
    const promote = "7k/P7/8/8/8/8/8/K7 w - - 0 1";
    expect(toSan(castle, "e1", "g1")).toBe("O-O");
    expect(toSan(castle, "e1", "e5")).toBeNull();
    expect(toSan(promote, "a7", "a8")).toBe("a8=Q+");
    expect(toSan(promote, "a7", "a8", "a8=N")).toBe("a8=N");
  });
});
