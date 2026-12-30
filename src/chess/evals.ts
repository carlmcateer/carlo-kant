import saved from "../data/evals.json";
import { evalKey } from "./positions";

const scores: Record<string, number> = saved;

/** Hundredths of a pawn, from White's side. Undefined if "npm run evals" has not been run for the position. */
export const scoreFor = (fen: string): number | undefined => scores[evalKey(fen)];

/** White's share of the bar, from 0 to 1. The curve is the one Lichess uses for winning chances. */
export const whiteShare = (score: number): number => 1 / (1 + Math.exp(-0.00368208 * score));

/** "+0.6" when White is better, "-0.6" when Black is. */
export function scoreText(score: number): string {
  const pawns = (Math.abs(score) / 100).toFixed(1);
  if (pawns === "0.0") return pawns;
  return `${score > 0 ? "+" : "-"}${pawns}`;
}

export function scoreWords(score: number): string {
  const size = Math.abs(score);
  if (size < 40) return "about level";
  const amount = size < 100 ? "a little better" : size < 250 ? "clearly better" : "winning";
  return `${score > 0 ? "White" : "Black"} is ${amount}`;
}
