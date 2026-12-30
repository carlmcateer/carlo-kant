import { Chessboard } from "react-chessboard";

type Props = {
  fen: string;
  side: "white" | "black";
  lastMove?: { from: string; to: string };
};

const lastMoveStyle = { backgroundColor: "var(--board-last-move)" };

/** The only component that knows about react-chessboard. */
export function Board({ fen, side, lastMove }: Props) {
  return (
    <Chessboard
      options={{
        id: "board",
        position: fen,
        boardOrientation: side,
        allowDragging: false,
        allowDrawingArrows: false,
        animationDurationInMs: 200,
        lightSquareStyle: { backgroundColor: "var(--board-light)" },
        darkSquareStyle: { backgroundColor: "var(--board-dark)" },
        lightSquareNotationStyle: { color: "var(--board-ink)" },
        darkSquareNotationStyle: { color: "var(--board-ink)" },
        squareStyles: lastMove
          ? { [lastMove.from]: lastMoveStyle, [lastMove.to]: lastMoveStyle }
          : {},
      }}
    />
  );
}
