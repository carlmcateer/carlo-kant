import type { Line } from "../data/types";
import { isMyMove, moveSource, positionId, replayLine, type Book, type Side, type Step } from "../chess/positions";
import { splitChunks } from "./chunks";

/** One stage of a line. `from` and `to` count moves played by both sides. */
export type Phase = {
  kind: "watch" | "guided" | "memory";
  chunk: number;
  from: number;
  to: number;
  /** Repeats earlier parts too, rather than only the new one. */
  replay: boolean;
  /** Covers the whole line. A clean one makes the line learned. */
  fullRun: boolean;
};

export type Lesson = {
  line: Line;
  side: Side;
  steps: Step[];
  phases: Phase[];
  chunkCount: number;
  book: Book;
};

export type Feedback =
  | { kind: "wrong"; played: string }
  | { kind: "other-line"; played: string; source: string }
  | { kind: "also-good"; played: string };

export type Session = {
  phase: number;
  /** How many moves have been played, by both sides. */
  ply: number;
  hint: 0 | 1 | 2;
  feedback: Feedback | null;
  /** No mistakes or hints so far in this phase. */
  clean: boolean;
};

export type Action =
  | { type: "next" }
  | { type: "back" }
  | { type: "opponent" }
  | { type: "play"; san: string }
  | { type: "hint" }
  | { type: "restart" }
  | { type: "continue" };

export function buildPhases(moveCount: number, side: Side): Phase[] {
  const mine = Array.from({ length: moveCount }, (_, i) => i).filter((i) => isMyMove(side, i));
  const sizes = splitChunks(mine.length);
  const phases: Phase[] = [];
  let from = 0;
  let done = 0;

  sizes.forEach((size, chunk) => {
    done += size;
    const isLast = chunk === sizes.length - 1;
    const to = isLast ? moveCount : mine[done - 1]! + 1;
    const fullRun = isLast && chunk === 0;
    phases.push({ kind: "watch", chunk, from, to, replay: false, fullRun: false });
    phases.push({ kind: "guided", chunk, from, to, replay: false, fullRun: false });
    phases.push({ kind: "memory", chunk, from, to, replay: false, fullRun });
    if (chunk > 0) phases.push({ kind: "memory", chunk, from: 0, to, replay: true, fullRun: isLast });
    from = to;
  });
  return phases;
}

export function createLesson(line: Line, side: Side, book: Book): Lesson {
  const phases = buildPhases(line.moves.length, side);
  const chunkCount = phases.at(-1)!.chunk + 1;
  return { line, side, steps: replayLine(line), phases, chunkCount, book };
}

/** How many parts lie wholly within the first `known` moves. */
export function partsDone(phases: Phase[], known: number): number {
  return phases.filter((p) => p.kind === "watch" && p.to <= known).length;
}

/**
 * Where to pick a line up again. `known` and `learned` count moves by both sides.
 * A learned line goes straight to the full run from memory. If it has been extended since,
 * it starts at the part where the new moves begin.
 */
export function resumePhase(lesson: Lesson, known: number, learned: number): number {
  const last = lesson.phases.length - 1;
  if (learned >= lesson.line.moves.length) return last;
  const parts = partsDone(lesson.phases, known);
  if (learned > 0) {
    const next = lesson.phases.findIndex((p) => p.kind === "watch" && p.chunk === parts);
    return next === -1 ? last : next;
  }
  if (parts === 0) return 0;
  const done = lesson.phases.findIndex((p) => p.kind === "memory" && !p.replay && p.chunk === parts - 1);
  return Math.min(done + 1, last);
}

export function startPhase(lesson: Lesson, phase: number): Session {
  return { phase, ply: lesson.phases[phase]!.from, hint: 0, feedback: null, clean: true };
}

export const currentPhase = (lesson: Lesson, s: Session): Phase => lesson.phases[s.phase]!;

export const isDone = (lesson: Lesson, s: Session): boolean => s.ply >= currentPhase(lesson, s).to;

export const isMyTurn = (lesson: Lesson, s: Session): boolean =>
  !isDone(lesson, s) && isMyMove(lesson.side, s.ply);

/** Where Back leads: one move in Watch, my previous move otherwise. Null if there is nowhere to go. */
export function backTarget(lesson: Lesson, s: Session): number | null {
  const { kind, from } = currentPhase(lesson, s);
  let ply = s.ply - 1;
  if (kind !== "watch") while (ply >= from && !isMyMove(lesson.side, ply)) ply--;
  return ply >= from ? ply : null;
}

export function reduce(lesson: Lesson, s: Session, action: Action): Session {
  const phase = currentPhase(lesson, s);
  const moveTo = (ply: number): Session => ({ ...s, ply, hint: 0, feedback: null });

  switch (action.type) {
    case "next":
      return phase.kind === "watch" && !isDone(lesson, s) ? moveTo(s.ply + 1) : s;

    case "back": {
      const ply = backTarget(lesson, s);
      return ply === null ? s : moveTo(ply);
    }

    case "opponent":
      return phase.kind !== "watch" && !isDone(lesson, s) && !isMyTurn(lesson, s) ? moveTo(s.ply + 1) : s;

    case "play": {
      if (phase.kind === "watch" || !isMyTurn(lesson, s)) return s;
      const step = lesson.steps[s.ply]!;
      if (action.san === step.san) return moveTo(s.ply + 1);
      // Once a mistake is being corrected, only the correct move clears it.
      if (s.feedback?.kind === "wrong") return s;
      const other = lesson.book
        .get(positionId(lesson.side, step.before))
        ?.moves.find((m) => m.san === action.san);
      if (other) {
        const mine = lesson.book
          .get(positionId(lesson.side, step.before))!
          .moves.filter((m) => m.lineId === lesson.line.id)
          .map((m) => m.openingName);
        return { ...s, feedback: { kind: "other-line", played: action.san, source: moveSource(other, mine) } };
      }
      if (lesson.line.moves[s.ply]!.alsoGood?.includes(action.san)) {
        return { ...s, feedback: { kind: "also-good", played: action.san } };
      }
      return { ...s, clean: false, feedback: { kind: "wrong", played: action.san } };
    }

    case "hint":
      if (phase.kind !== "memory" || !isMyTurn(lesson, s) || s.feedback?.kind === "wrong") return s;
      return { ...s, clean: false, feedback: null, hint: s.hint === 0 ? 1 : 2 };

    case "restart":
      return startPhase(lesson, s.phase);

    case "continue":
      return isDone(lesson, s) && s.phase < lesson.phases.length - 1 ? startPhase(lesson, s.phase + 1) : s;
  }
}
