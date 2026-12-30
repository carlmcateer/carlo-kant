import { useEffect, useRef } from "react";

/** The moves played so far, in one row that scrolls sideways to the latest. */
export function MoveList({ sans }: { sans: string[] }) {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const row = list.current;
    row?.scrollTo({ left: row.scrollWidth });
  }, [sans.length]);

  return (
    <ol className="moves" ref={list} aria-label="Moves played" tabIndex={0}>
      {sans.map((san, i) => (
        <li key={i}>
          {i % 2 === 0 && <span className="move-number">{i / 2 + 1}.</span>}
          <span className="move" aria-current={i === sans.length - 1 ? "step" : undefined}>
            {san}
          </span>
        </li>
      ))}
    </ol>
  );
}
