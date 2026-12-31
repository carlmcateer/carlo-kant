import { Chess, type Square } from "chess.js";
import type { Line, Opening } from "../data/types";

export type Side = Opening["side"];
export type Squares = { from: string; to: string };

export type Step = Squares & {
  san: string;
  /** The position before the move. */
  before: string;
  /** The position after the move. */
  fen: string;
};

export const START_FEN = new Chess().fen();

/** Plays a line from where it begins. Throws if a move is illegal. */
export function replayLine(line: Line): Step[] {
  const game = new Chess(line.start?.fen);
  return line.moves.map(({ san }) => {
    const move = game.move(san);
    return { san: move.san, from: move.from, to: move.to, before: move.before, fen: move.after };
  });
}

/** True if the side being trained makes the move at this index (0 is White's first move). */
export function isMyMove(side: Side, index: number): boolean {
  return (index % 2 === 0) === (side === "white");
}

/** "3. Bc4" or "3... Bc5". */
export function moveLabel(index: number, san: string): string {
  return `${Math.floor(index / 2) + 1}${index % 2 === 0 ? "." : "..."} ${san}`;
}

/**
 * Turns a drag or a pair of taps into standard notation, or null if it is not legal.
 * `expected` settles which piece to promote to. Otherwise it is a queen.
 */
export function toSan(fen: string, from: string, to: string, expected?: string): string | null {
  const matches = new Chess(fen).moves({ verbose: true }).filter((m) => m.from === from && m.to === to);
  const match =
    matches.find((m) => m.san === expected) ?? matches.find((m) => m.promotion === "q") ?? matches[0];
  return match?.san ?? null;
}

/** True if the side has a piece on this square. */
export function hasPiece(fen: string, side: Side, square: string): boolean {
  return new Chess(fen).get(square as Square)?.color === side[0];
}

export function legalTargets(fen: string, from: string): string[] {
  return new Chess(fen)
    .moves({ verbose: true })
    .filter((m) => m.from === from)
    .map((m) => m.to);
}

/** The first four FEN fields, so move counters do not split a position in two. */
export function evalKey(fen: string): string {
  return fen.split(" ").slice(0, 4).join(" ");
}

export function positionId(side: Side, fen: string): string {
  return `${side}:${evalKey(fen)}`;
}

export type BookMove = Squares & {
  san: string;
  note: string;
  alsoGood: string[];
  fen: string;
  /** How many moves come before it in its line. */
  index: number;
  lineId: string;
  lineName: string;
  openingName: string;
};

export type BookPosition = {
  id: string;
  side: Side;
  fen: string;
  /** The opponent's move that led here. */
  lastMove?: Squares;
  /** The move each line plays here. Lines that share the position each add one. */
  moves: BookMove[];
};

export type Book = Map<string, BookPosition>;

/** Every position where it is the trained side's turn, across all lines. */
export function buildBook(openings: Opening[]): Book {
  const book: Book = new Map();
  for (const opening of openings) {
    for (const line of opening.lines) {
      const steps = replayLine(line);
      steps.forEach((step, i) => {
        if (!isMyMove(opening.side, i)) return;
        const id = positionId(opening.side, step.before);
        let position = book.get(id);
        if (!position) {
          position = {
            id,
            side: opening.side,
            fen: step.before,
            lastMove: steps[i - 1],
            moves: [],
          };
          book.set(id, position);
        }
        const { san, from, to, fen } = step;
        const { note, alsoGood = [] } = line.moves[i]!;
        position.moves.push({
          san,
          from,
          to,
          fen,
          note,
          alsoGood,
          index: i,
          lineId: line.id,
          lineName: line.name,
          openingName: opening.name,
        });
      });
    }
  }
  return book;
}

/** Where a move comes from: its line, or its opening if that is not one of the openings given. */
export function moveSource(move: BookMove, openingNames: string[]): string {
  return openingNames.includes(move.openingName) ? move.lineName : move.openingName;
}
