import { DefaultScheduler, Rating } from "ts-fsrs";

// Short steps, so a missed card comes back within the same session.
const scheduler = await DefaultScheduler({
  learningSteps: ["1m"],
  relearningSteps: ["1m"],
  enableFuzz: false,
});

type Card = ReturnType<typeof scheduler.newCard>;

/** A card as saved in JSON, where dates are text. */
export type SavedCard = Omit<Card, "dueAt" | "lastReviewAt"> & {
  dueAt: string;
  lastReviewAt: string | null;
};

export type Grade = "again" | "hard" | "good";

const ratings = { again: Rating.Again, hard: Rating.Hard, good: Rating.Good } as const;

function save(card: Card): SavedCard {
  return {
    ...card,
    dueAt: card.dueAt.toISOString(),
    lastReviewAt: card.lastReviewAt?.toISOString() ?? null,
  };
}

function restore(card: SavedCard): Card {
  return {
    ...card,
    dueAt: new Date(card.dueAt),
    lastReviewAt: card.lastReviewAt === null ? null : new Date(card.lastReviewAt),
  } as Card;
}

/** A new card is due straight away. */
export function newCard(now: Date): SavedCard {
  return save(scheduler.newCard({ now }));
}

export function gradeCard(saved: SavedCard, grade: Grade, now: Date): SavedCard {
  const card = restore(saved);
  // If the device clock went backwards, do not review before the last review.
  const at = card.lastReviewAt && card.lastReviewAt > now ? card.lastReviewAt : now;
  return save(scheduler.review({ card, grade: ratings[grade], now: at }).card);
}

/** Checks imported data by asking the scheduler whether it can use it. */
export function isSavedCard(value: unknown): value is SavedCard {
  if (typeof value !== "object" || value === null) return false;
  const card = value as SavedCard;
  if (typeof card.dueAt !== "string") return false;
  if (card.lastReviewAt !== null && typeof card.lastReviewAt !== "string") return false;
  try {
    gradeCard(card, "good", new Date());
    return true;
  } catch {
    return false;
  }
}

/** Only the first attempt counts, so a mistake outweighs a hint. */
export function gradeFor(attempt: { wrong: boolean; hinted: boolean }): Grade {
  if (attempt.wrong) return "again";
  return attempt.hinted ? "hard" : "good";
}
