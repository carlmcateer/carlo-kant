import { Bar } from "../components/Bar";
import type { Opening } from "../data/types";
import { isMyMove } from "../chess/positions";
import { lineStatus } from "../progress/progress";
import { useProgress } from "../progress/store";
import { splitChunks } from "../trainer/chunks";

export function OpeningScreen({ opening }: { opening: Opening }) {
  const progress = useProgress();
  const main = opening.lines[0]!;

  return (
    <main className="page">
      <Bar
        back="#/"
        backLabel="Home"
        title={opening.name}
        detail={`You play ${opening.side === "white" ? "White" : "Black"}`}
      />
      <p>{opening.summary}</p>
      <ul className="list">
        {opening.lines.map((line) => {
          const status = lineStatus(progress, opening, line);
          if (status === "locked") {
            return (
              <li key={line.id} className="row locked">
                <strong>{line.name}</strong>
                <span>Locked. Learn the {main.name} first.</span>
              </li>
            );
          }
          const parts = splitChunks(line.moves.filter((_, i) => isMyMove(opening.side, i)).length).length;
          const done = Math.min(progress.lines[line.id]?.chunksDone ?? 0, parts);
          return (
            <li key={line.id}>
              <a className="row" href={`#/line/${line.id}`}>
                <strong>{line.name}</strong>
                {status === "learned" ? (
                  <span className="learned">Learned. Tap to play it from memory.</span>
                ) : (
                  <span>
                    Learning: {done} of {parts} parts done
                  </span>
                )}
              </a>
              {(status === "learned" || done > 0) && (
                <a className="again" href={`#/line/${line.id}/start`}>
                  Watch from the start
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
