import { memo } from "react";
import { Chess } from "chess.js";
import { defaultPieces } from "react-chessboard";
import type { Line } from "../data/types";
import { replayLine, type Side } from "../chess/positions";

/** A small picture of where a line ends up. Decoration only, so screen readers skip it. */
export const MiniBoard = memo(function MiniBoard({ line, side }: { line: Line; side: Side }) {
  const board = new Chess(replayLine(line).at(-1)!.fen).board();
  const rows = side === "white" ? board : board.toReversed().map((row) => row.toReversed());
  return (
    <svg className="mini-board" viewBox="0 0 8 8" aria-hidden="true">
      <rect width="8" height="8" fill="var(--board-light)" />
      <path
        fill="var(--board-dark)"
        d={rows.flatMap((row, y) => row.map((_, x) => ((x + y) % 2 ? `M${x} ${y}h1v1h-1z` : ""))).join("")}
      />
      {rows.flatMap((row, y) =>
        row.map(
          (piece, x) =>
            piece && (
              <svg key={piece.square} x={x} y={y} width="1" height="1" viewBox="0 0 45 45">
                {defaultPieces[piece.color + piece.type.toUpperCase()]!()}
              </svg>
            ),
        ),
      )}
    </svg>
  );
});
