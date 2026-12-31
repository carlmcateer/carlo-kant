import { MiniBoard } from "../components/MiniBoard";
import { book, courses, openings, tactics } from "../data";
import type { Opening } from "../data/types";
import { isLearned, lineToContinue, type Progress } from "../progress/progress";
import { useProgress } from "../progress/store";
import { dueCards } from "../review/queue";
import { Carlo } from "../teacher/Carlo";
import { greeting } from "../teacher/lines";
import { useNow } from "../useNow";

export function Home() {
  const progress = useProgress();
  const due = dueCards(progress, book, useNow()).length;
  const next = lineToContinue(progress, courses);
  const started = next && progress.lines[next.line.id];

  const hello = greeting({ started: Object.keys(progress.lines).length > 0, due, next: next?.line.name ?? null });

  return (
    <main className="page">
      <header className="title">
        <h1>Carlo Kant</h1>
        <a href="#/settings">Settings</a>
      </header>

      <Carlo className="big" says={hello.text}>
        <h2>{hello.title}</h2>
        <p>{hello.text}</p>
      </Carlo>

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
        <a className="button" href="#/why">
          Ask me why
        </a>
      </div>

      <h2>Openings</h2>
      <Courses courses={openings} progress={progress} />

      <h2>Tactics</h2>
      <Courses courses={tactics} progress={progress} />
    </main>
  );
}

function Courses({ courses, progress }: { courses: Opening[]; progress: Progress }) {
  return (
    <ul className="list">
      {courses.map((opening) => {
        const learned = opening.lines.filter((line) => isLearned(progress, line)).length;
        return (
          <li key={opening.id}>
            <a className="row pictured" href={`#/opening/${opening.id}`}>
              <MiniBoard line={opening.lines[0]!} side={opening.side} />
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
  );
}
