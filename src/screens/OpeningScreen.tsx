import { Bar } from "../components/Bar";
import { MiniBoard } from "../components/MiniBoard";
import { Carlo } from "../teacher/Carlo";
import type { Opening } from "../data/types";
import { isMyMove } from "../chess/positions";
import { learnedMoves, lineStatus } from "../progress/progress";
import { useProgress } from "../progress/store";
import { buildPhases, partsDone } from "../trainer/session";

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
      <Carlo className="big" says={opening.id}>
        <p>{opening.summary}</p>
      </Carlo>
      <ul className="list">
        {opening.lines.map((line) => {
          const status = lineStatus(progress, opening, line);
          if (status === "locked") {
            return (
              <li key={line.id} className="row pictured locked">
                <MiniBoard line={line} side={opening.side} />
                <strong>{line.name}</strong>
                <span>Locked. Learn the {main.name} first.</span>
              </li>
            );
          }
          const phases = buildPhases(line.moves.length, opening.side);
          const parts = partsDone(phases, line.moves.length);
          const done = partsDone(phases, progress.lines[line.id]?.known ?? 0);
          const learned = learnedMoves(progress, line.id);
          const added = line.moves.filter((_, i) => i >= learned && isMyMove(opening.side, i)).length;
          return (
            <li key={line.id}>
              <a className="row pictured" href={`#/line/${line.id}`}>
                <MiniBoard line={line} side={opening.side} />
                <strong>{line.name}</strong>
                {status === "learned" ? (
                  <span className="learned">Learned. Tap to play it from memory.</span>
                ) : learned > 0 ? (
                  <span className="learned">
                    Learned to move {Math.ceil(learned / 2)}. {added} new {added === 1 ? "move" : "moves"} to learn.
                  </span>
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
