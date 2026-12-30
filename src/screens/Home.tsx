import { book, openings } from "../data";
import { isLearned, lineToContinue } from "../progress/progress";
import { useProgress } from "../progress/store";
import { dueCards } from "../review/queue";
import { useNow } from "../useNow";

export function Home() {
  const progress = useProgress();
  const due = dueCards(progress, book, useNow()).length;
  const next = lineToContinue(progress, openings);
  const started = next && progress.lines[next.line.id];

  return (
    <main className="page">
      <header className="title">
        <h1>Caro-Cant</h1>
        <a href="#/settings">Settings</a>
      </header>

      <div className="actions">
        {next && (
          <a className="button primary" href={`#/line/${next.line.id}`}>
            {started ? "Continue" : "Start"}
            <small>
              {next.opening.name}: {next.line.name}
            </small>
          </a>
        )}
        <a className="button" href="#/review">
          Review ({due} due)
        </a>
      </div>

      <h2>Openings</h2>
      <ul className="list">
        {openings.map((opening) => {
          const learned = opening.lines.filter((line) => isLearned(progress, line.id)).length;
          return (
            <li key={opening.id}>
              <a className="row" href={`#/opening/${opening.id}`}>
                <strong>{opening.name}</strong>
                <span>You play {opening.side === "white" ? "White" : "Black"}</span>
                <progress value={learned} max={opening.lines.length} aria-label={`${opening.name} progress`} />
                <span>
                  {learned} of {opening.lines.length} lines learned
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
