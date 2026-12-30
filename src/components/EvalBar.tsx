import { scoreFor, scoreText, scoreWords, whiteShare } from "../chess/evals";
import type { Side } from "../chess/positions";
import { useLook } from "../theme/look";

/** The bar beside the board, with your own colour at the bottom. The number is in Score, where it has room to be read. */
export function EvalBar({ fen, side }: { fen: string; side: Side }) {
  const score = scoreFor(fen);
  if (!useLook().evalBar || score === undefined) return null;
  return (
    <div className={side === "white" ? "eval" : "eval flipped"} aria-hidden="true">
      <span style={{ transform: `scaleY(${whiteShare(score)})` }} />
    </div>
  );
}

export function Score({ fen }: { fen: string }) {
  const score = scoreFor(fen);
  if (!useLook().evalBar || score === undefined) return null;
  return (
    <span className="score" role="img" aria-label={`Engine score ${scoreText(score)}, ${scoreWords(score)}`}>
      {scoreText(score)}
    </span>
  );
}
