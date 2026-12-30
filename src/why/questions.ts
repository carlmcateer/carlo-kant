import { moveLabel, positionId, replayLine, type Side, type Squares } from "../chess/positions";
import type { Opening } from "../data/types";
import type { Progress } from "../progress/progress";
import { gradeCard, newCard } from "../review/cards";

export const ROUND_SIZE = 5;

export type Question = {
  /** The key of its card in the saved progress. Review looks up positions, so it never sees these. */
  id: string;
  side: Side;
  /** The position after the move. */
  fen: string;
  lastMove: Squares;
  /** "6. h4" */
  label: string;
  reason: string;
  notWhy: [string, string];
  /** Every place the move appears, so that finishing any of those lines is enough. */
  uses: { lineId: string; index: number }[];
};

/** One question for each move with wrong answers, however many lines share it. */
export function buildQuestions(openings: Opening[]): Question[] {
  const questions = new Map<string, Question>();
  const uses = new Map<string, Question["uses"]>();
  for (const { side, lines } of openings) {
    for (const line of lines) {
      replayLine(line).forEach((step, index) => {
        const id = `why:${positionId(side, step.before)}:${step.san}`;
        const places = uses.get(id) ?? [];
        places.push({ lineId: line.id, index });
        uses.set(id, places);
        const { note, notWhy } = line.moves[index]!;
        if (!notWhy || questions.has(id)) return;
        const { from, to, fen, san } = step;
        questions.set(id, { id, side, fen, lastMove: { from, to }, label: moveLabel(index, san), reason: note, notWhy, uses: places });
      });
    }
  }
  return [...questions.values()];
}

/** Questions about moves in the parts of lines that have been finished. */
export function openQuestions(p: Progress, questions: Question[]): Question[] {
  return questions.filter(({ uses }) => uses.some(({ lineId, index }) => index < (p.lines[lineId]?.known ?? 0)));
}

export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/** Questions that are due again, longest wait first, then ones never asked. */
export function pickRound(p: Progress, questions: Question[], now: Date, random: () => number = Math.random): Question[] {
  const open = openQuestions(p, questions);
  const dueAt = ({ id }: Question) => Date.parse(p.cards[id]!.dueAt);
  const due = open.filter((q) => p.cards[q.id] && dueAt(q) <= now.getTime()).sort((a, b) => dueAt(a) - dueAt(b));
  const fresh = shuffle(open.filter((q) => !p.cards[q.id]), random);
  return [...due, ...fresh].slice(0, ROUND_SIZE);
}

/** When the next question comes back, or null if none has been asked. */
export function nextDue(p: Progress, questions: Question[]): Date | null {
  const times = openQuestions(p, questions).flatMap(({ id }) => (p.cards[id] ? [Date.parse(p.cards[id].dueAt)] : []));
  return times.length > 0 ? new Date(Math.min(...times)) : null;
}

export function answer(p: Progress, question: Question, right: boolean, now: Date): Progress {
  const card = p.cards[question.id] ?? newCard(now);
  return { ...p, cards: { ...p.cards, [question.id]: gradeCard(card, right ? "good" : "again", now) } };
}
