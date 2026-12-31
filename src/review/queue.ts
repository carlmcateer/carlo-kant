import type { Book, BookMove, BookPosition } from "../chess/positions";
import { isTaught, type Progress } from "../progress/progress";
import type { SavedCard } from "./cards";

export type ReviewCard = {
  position: BookPosition;
  /** Every correct move here, as far as each line has been learned. */
  accepted: BookMove[];
  card: SavedCard;
};

/** All cards that belong to learned lines, soonest first. */
export function reviewCards(p: Progress, book: Book): ReviewCard[] {
  const cards: ReviewCard[] = [];
  for (const position of book.values()) {
    const card = p.cards[position.id];
    const accepted = position.moves.filter((move) => isTaught(p, move));
    if (card && accepted.length > 0) cards.push({ position, accepted, card });
  }
  return cards.sort((a, b) => Date.parse(a.card.dueAt) - Date.parse(b.card.dueAt));
}

export function dueCards(p: Progress, book: Book, now: Date): ReviewCard[] {
  return reviewCards(p, book).filter(({ card }) => Date.parse(card.dueAt) <= now.getTime());
}

/** The card that has waited longest. Cards due at the same moment come in random order. */
export function pickNext(due: ReviewCard[], random: () => number = Math.random): ReviewCard | null {
  const first = due[0];
  if (!first) return null;
  const tied = due.filter(({ card }) => card.dueAt === first.card.dueAt);
  return tied[Math.floor(random() * tied.length)]!;
}

export type Verdict =
  | { kind: "correct"; move: BookMove }
  | { kind: "other-line"; move: BookMove }
  | { kind: "also-good" }
  | { kind: "wrong" };

export function judge({ position, accepted }: ReviewCard, san: string): Verdict {
  const correct = accepted.find((move) => move.san === san);
  if (correct) return { kind: "correct", move: correct };
  const other = position.moves.find((move) => move.san === san);
  if (other) return { kind: "other-line", move: other };
  return { kind: accepted.some((move) => move.alsoGood.includes(san)) ? "also-good" : "wrong" };
}
