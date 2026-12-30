import type { Line, Opening } from "../data/types";
import type { Book } from "../chess/positions";
import { isSavedCard, newCard, type SavedCard } from "../review/cards";

export const VERSION = 1;

export type LineProgress = { chunksDone: number; learned: boolean; lastPlayed: string };

export type Progress = {
  version: typeof VERSION;
  settings: { unlockAll: boolean };
  lines: Record<string, LineProgress>;
  /** Scheduling only. The accepted moves always come from the opening data. */
  cards: Record<string, SavedCard>;
};

export type LineStatus = "locked" | "learning" | "learned";

export const emptyProgress = (): Progress => ({
  version: VERSION,
  settings: { unlockAll: false },
  lines: {},
  cards: {},
});

export const isLearned = (p: Progress, lineId: string): boolean => p.lines[lineId]?.learned ?? false;

export function lineStatus(p: Progress, opening: Opening, line: Line): LineStatus {
  if (isLearned(p, line.id)) return "learned";
  const main = opening.lines[0]!;
  return line === main || p.settings.unlockAll || isLearned(p, main.id) ? "learning" : "locked";
}

/** The unfinished line played most recently, or else the first one that is open. */
export function lineToContinue(p: Progress, openings: Opening[]): { opening: Opening; line: Line } | null {
  const open = openings
    .flatMap((opening) => opening.lines.map((line) => ({ opening, line })))
    .filter(({ opening, line }) => lineStatus(p, opening, line) === "learning");
  const played = open
    .filter(({ line }) => p.lines[line.id])
    .sort((a, b) => p.lines[b.line.id]!.lastPlayed.localeCompare(p.lines[a.line.id]!.lastPlayed));
  return played[0] ?? open[0] ?? null;
}

export function recordLine(
  p: Progress,
  lineId: string,
  change: { chunksDone?: number; learned?: boolean },
  now: Date,
): Progress {
  const old = p.lines[lineId];
  const next: LineProgress = {
    // Practising a line again never takes progress away.
    chunksDone: Math.max(old?.chunksDone ?? 0, change.chunksDone ?? 0),
    learned: (old?.learned ?? false) || (change.learned ?? false),
    lastPlayed: now.toISOString(),
  };
  return { ...p, lines: { ...p.lines, [lineId]: next } };
}

/** Adds a card for every position in a learned line that has none. Existing cards keep their schedule. */
export function addMissingCards(p: Progress, book: Book, now: Date): Progress {
  const cards = { ...p.cards };
  for (const position of book.values()) {
    if (!cards[position.id] && position.moves.some((move) => isLearned(p, move.lineId))) {
      cards[position.id] = newCard(now);
    }
  }
  return { ...p, cards };
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function isLineProgress(value: unknown): value is LineProgress {
  return (
    isObject(value) &&
    Number.isInteger(value.chunksDone) &&
    (value.chunksDone as number) >= 0 &&
    typeof value.learned === "boolean" &&
    typeof value.lastPlayed === "string" &&
    !Number.isNaN(Date.parse(value.lastPlayed))
  );
}

/** Reads saved or imported progress. Throws an error the user can read if it is not usable. */
export function parseProgress(text: string): Progress {
  const damaged = new Error("This file is not Caro-Cant progress, or it is damaged.");
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw damaged;
  }
  if (!isObject(data) || !Number.isInteger(data.version)) throw damaged;
  if ((data.version as number) > VERSION) {
    throw new Error("This progress comes from a newer version of the app. Reload the page and try again.");
  }
  // When VERSION goes up, convert older data here before checking it.
  if (data.version !== VERSION) throw damaged;

  const { settings, lines, cards } = data;
  if (!isObject(settings) || typeof settings.unlockAll !== "boolean") throw damaged;
  if (!isObject(lines) || !Object.values(lines).every(isLineProgress)) throw damaged;
  if (!isObject(cards) || !Object.values(cards).every(isSavedCard)) throw damaged;
  return {
    version: VERSION,
    settings: { unlockAll: settings.unlockAll },
    lines: lines as Record<string, LineProgress>,
    cards: cards as Record<string, SavedCard>,
  };
}
