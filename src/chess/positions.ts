import { Chess } from "chess.js";
import type { Line } from "../data/types";

export type Step = {
  san: string;
  from: string;
  to: string;
  /** The position after the move. */
  fen: string;
};

export const START_FEN = new Chess().fen();

/** Plays a line from the starting position. Throws if a move is illegal. */
export function replayLine(line: Line): Step[] {
  const game = new Chess();
  return line.moves.map(({ san }) => {
    const move = game.move(san);
    return { san: move.san, from: move.from, to: move.to, fen: move.after };
  });
}
