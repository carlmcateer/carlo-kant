import { useEffect, useRef, useState } from "react";
import { Chessboard, defaultAlphaNotationStyle, defaultArrowOptions, defaultNumericNotationStyle } from "react-chessboard";
import { ARROW_OPACITY, palettes } from "../theme/palettes";
import { useLook, useMotion } from "../theme/look";
import { hasPiece, legalTargets, type Side, type Squares } from "../chess/positions";

type Props = {
  fen: string;
  side: Side;
  lastMove?: Squares;
  arrow?: Squares;
  /** Squares to highlight as a hint. */
  hints?: string[];
  /** A square to light up briefly, after a correct move. */
  praise?: string;
  /** Leave out to make the board view-only. Returns true if the piece should stay where it was put. */
  onMove?: (from: string, to: string) => boolean;
};

const fill = (color: string) => ({ backgroundColor: `var(--board-${color})` });
const target = { backgroundImage: "radial-gradient(circle, var(--board-target) 24%, transparent 26%)" };

function squareAt({ x, y }: { x: number; y: number }): string | null {
  const square = document.elementsFromPoint(x, y).find((el) => el instanceof HTMLElement && el.dataset.square);
  return (square as HTMLElement | undefined)?.dataset.square ?? null;
}

/** The only component that knows about react-chessboard. Takes both drags and taps. */
export function Board({ fen, side, lastMove, arrow, hints = [], praise, onMove }: Props) {
  const moving = useMotion();
  const { palette } = useLook();
  const arrowColour = palettes.find((p) => p.id === palette)!.board.arrow;
  const [selection, setSelection] = useState<{ fen: string; square: string } | null>(null);
  // After a quick drag the library can report a square the piece only passed over,
  // so note where the finger or mouse really let go.
  const release = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const onPointerUp = (e: PointerEvent) => {
      release.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("pointerup", onPointerUp, true);
    return () => window.removeEventListener("pointerup", onPointerUp, true);
  }, []);

  // A selection only holds for the position it was made in.
  const selected = onMove && selection?.fen === fen ? selection.square : null;
  const targets = selected ? legalTargets(fen, selected) : [];

  const squareStyles: Record<string, React.CSSProperties> = {};
  if (lastMove) squareStyles[lastMove.from] = squareStyles[lastMove.to] = fill("last-move");
  for (const square of hints) squareStyles[square] = fill("hint");
  if (praise && moving) squareStyles[praise] = { ...squareStyles[praise], animation: "praise 600ms ease-out" };
  if (selected) squareStyles[selected] = fill("selected");
  for (const square of targets) squareStyles[square] = { ...squareStyles[square], ...target };

  return (
    <Chessboard
      options={{
        id: "board",
        position: fen,
        boardOrientation: side,
        allowDragging: onMove !== undefined,
        allowDragOffBoard: false,
        // A finger never stays perfectly still, so small movements still count as a tap.
        dragActivationDistance: 8,
        allowDrawingArrows: false,
        animationDurationInMs: moving ? 200 : 0,
        // Starts beside the piece rather than on top of it.
        arrowOptions: { ...defaultArrowOptions, opacity: ARROW_OPACITY, arrowStartOffset: 0.35 },
        lightSquareStyle: fill("light"),
        darkSquareStyle: fill("dark"),
        lightSquareNotationStyle: { color: "var(--board-ink)" },
        darkSquareNotationStyle: { color: "var(--board-ink)" },
        alphaNotationStyle: { ...defaultAlphaNotationStyle, right: 2, bottom: 1, lineHeight: 1 },
        numericNotationStyle: { ...defaultNumericNotationStyle, left: 2, top: 1, lineHeight: 1 },
        squareStyles,
        arrows: arrow ? [{ startSquare: arrow.from, endSquare: arrow.to, color: arrowColour }] : [],
        canDragPiece: ({ piece }) => piece.pieceType[0] === side[0],
        onPieceDrag: () => {
          release.current = null;
          setSelection(null);
        },
        onPieceDrop: ({ sourceSquare, targetSquare }) => {
          // Dragging with the keyboard has no release point.
          const to = release.current ? squareAt(release.current) : targetSquare;
          return to !== null && to !== sourceSquare && (onMove?.(sourceSquare, to) ?? false);
        },
        onSquareClick: ({ square }) => {
          if (!onMove) return;
          if (selected && targets.includes(square)) {
            setSelection(null);
            onMove(selected, square);
          } else {
            // Ask the position, not the library: while pieces slide it still reports the old one.
            setSelection(hasPiece(fen, side, square) && square !== selected ? { fen, square } : null);
          }
        },
      }}
    />
  );
}
