import { useMemo, useState } from "react";
import { Board } from "./components/Board";
import { MoveList } from "./components/MoveList";
import { START_FEN, replayLine } from "./chess/positions";
import { openings } from "./data";

const entries = openings.flatMap((opening) => opening.lines.map((line) => ({ opening, line })));

export function App() {
  const [index, setIndex] = useState(0);
  const [ply, setPly] = useState(0);

  const { opening, line } = entries[index]!;
  const steps = useMemo(() => replayLine(line), [line]);
  const step = steps[ply - 1];
  const move = line.moves[ply - 1];
  const atEnd = ply === steps.length;

  function chooseLine(next: number) {
    setIndex(next);
    setPly(0);
  }

  return (
    <main className="viewer">
      <header className="picker">
        <label htmlFor="line">Line</label>
        <select id="line" value={index} onChange={(e) => chooseLine(Number(e.target.value))}>
          {openings.map((o) => (
            <optgroup key={o.id} label={`${o.name} (you play ${o.side === "white" ? "White" : "Black"})`}>
              {entries.map((entry, i) =>
                entry.opening === o ? (
                  <option key={entry.line.id} value={i}>
                    {o.name}: {entry.line.name}
                  </option>
                ) : null,
              )}
            </optgroup>
          ))}
        </select>
      </header>

      <div className="board">
        <Board fen={step?.fen ?? START_FEN} side={opening.side} lastMove={step} />
      </div>

      <section className="panel">
        <MoveList moves={line.moves} ply={ply} onSelect={setPly} />

        <div className="note" aria-live="polite">
          {move ? (
            <>
              <h2>
                {Math.ceil(ply / 2)}
                {ply % 2 === 1 ? ". " : "... "}
                {move.san}
              </h2>
              <p>{move.note}</p>
              {atEnd && (
                <p>
                  <strong>What next?</strong> {line.planAfter}
                </p>
              )}
            </>
          ) : (
            <>
              <h2>{opening.name}</h2>
              <p>{opening.summary}</p>
            </>
          )}
        </div>

        <div className="controls">
          <button type="button" onClick={() => setPly(ply - 1)} disabled={ply === 0}>
            Back
          </button>
          <button type="button" className="primary" onClick={() => setPly(ply + 1)} disabled={atEnd}>
            Next
          </button>
        </div>
      </section>
    </main>
  );
}
