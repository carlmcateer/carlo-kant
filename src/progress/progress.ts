import type { Line, Opening } from "../data/types";
import type { Book, BookMove, Side } from "../chess/positions";
import { buildPhases } from "../trainer/session";
import { isSavedCard, newCard, type SavedCard } from "../review/cards";

export const VERSION = 2;

/** Counts moves by both sides rather than parts, so that a line can be extended later. */
export type LineProgress = {
  /** How far the finished parts reach. */
  known: number;
  /** How long the line was when a clean full run was last played. 0 if never. */
  learned: number;
  lastPlayed: string;
};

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

export const learnedMoves = (p: Progress, lineId: string): number => p.lines[lineId]?.learned ?? 0;

export const isLearned = (p: Progress, line: Line): boolean => learnedMoves(p, line.id) >= line.moves.length;

/** True once the line has been learned at least as far as this move. */
export const isTaught = (p: Progress, move: BookMove): boolean => move.index < learnedMoves(p, move.lineId);

export function lineStatus(p: Progress, opening: Opening, line: Line): LineStatus {
  if (isLearned(p, line)) return "learned";
  const main = opening.lines[0]!;
  // Extending a line never locks anything again.
  const open = line === main || p.settings.unlockAll || learnedMoves(p, main.id) > 0 || learnedMoves(p, line.id) > 0;
  return open ? "learning" : "locked";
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
  change: { known?: number; learned?: number },
  now: Date,
): Progress {
  const old = p.lines[lineId];
  const next: LineProgress = {
    // Practising a line again never takes progress away.
    known: Math.max(old?.known ?? 0, change.known ?? 0),
    learned: Math.max(old?.learned ?? 0, change.learned ?? 0),
    lastPlayed: now.toISOString(),
  };
  return { ...p, lines: { ...p.lines, [lineId]: next } };
}

/** Adds a card for every position learned so far that has none. Existing cards keep their schedule. */
export function addMissingCards(p: Progress, book: Book, now: Date): Progress {
  const cards = { ...p.cards };
  for (const position of book.values()) {
    if (!cards[position.id] && position.moves.some((move) => isTaught(p, move))) {
      cards[position.id] = newCard(now);
    }
  }
  return { ...p, cards };
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isCount = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0;

const isDate = (value: unknown): value is string => typeof value === "string" && !Number.isNaN(Date.parse(value));

const isLineProgress = (value: unknown): value is LineProgress =>
  isObject(value) && isCount(value.known) && isCount(value.learned) && isDate(value.lastPlayed);

/** How long each line was in version 1, which saved parts and a yes or no instead of move counts. */
const version1Lines: Record<string, [moves: number, side: Side]> = {
  "italian-giuoco-pianissimo": [19, "white"],
  "italian-two-knights-d3": [19, "white"],
  "italian-hungarian": [15, "white"],
  "caro-kann-classical": [20, "black"],
  "caro-kann-advance": [16, "black"],
  "caro-kann-exchange": [20, "black"],
  "caro-kann-panov": [20, "black"],
  "kings-indian-mar-del-plata": [24, "black"],
  "kings-indian-samisch": [18, "black"],
  "kings-indian-fianchetto": [18, "black"],
  "kings-indian-four-pawns": [18, "black"],
};

/** Returns null if the data is not valid version 1 progress. */
function linesFromVersion1(lines: unknown): Record<string, LineProgress> | null {
  if (!isObject(lines)) return null;
  const result: [string, LineProgress][] = [];
  for (const [id, line] of Object.entries(lines)) {
    if (!isObject(line)) return null;
    const { chunksDone, learned, lastPlayed } = line;
    if (!isCount(chunksDone) || typeof learned !== "boolean" || !isDate(lastPlayed)) return null;
    const old = Object.hasOwn(version1Lines, id) ? version1Lines[id] : undefined;
    if (!old) continue;
    const parts = buildPhases(...old).filter((phase) => phase.kind === "watch");
    const known = learned ? old[0] : (parts[Math.min(chunksDone, parts.length) - 1]?.to ?? 0);
    result.push([id, { known, learned: learned ? old[0] : 0, lastPlayed }]);
  }
  return Object.fromEntries(result);
}

/** Reads saved or imported progress. Throws an error the user can read if it is not usable. */
export function parseProgress(text: string): Progress {
  const damaged = new Error("This file is not Carlo Kant progress, or it is damaged.");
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
  if (data.version !== VERSION && data.version !== 1) throw damaged;

  const { settings, cards } = data;
  const lines = data.version === 1 ? linesFromVersion1(data.lines) : data.lines;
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
