import { useEffect, useRef } from "react";
import type { Move } from "../data/types";

type Props = {
  moves: Move[];
  /** How many moves have been played. 0 is the starting position. */
  ply: number;
  onSelect: (ply: number) => void;
};

/** One row that scrolls sideways, so it never pushes the buttons off a phone screen. */
export function MoveList({ moves, ply, onSelect }: Props) {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const row = list.current;
    if (!row) return;
    const current = row.querySelector<HTMLElement>("[aria-current]");
    const left = current ? current.offsetLeft - (row.clientWidth - current.offsetWidth) / 2 : 0;
    row.scrollTo({ left });
  }, [ply, moves]);

  return (
    <ol className="moves" ref={list} aria-label="Moves">
      {moves.map((move, i) => (
        <li key={i}>
          {i % 2 === 0 && <span className="move-number">{i / 2 + 1}.</span>}
          <button
            type="button"
            className="move"
            aria-current={ply === i + 1 ? "step" : undefined}
            onClick={() => onSelect(i + 1)}
          >
            {move.san}
          </button>
        </li>
      ))}
    </ol>
  );
}
