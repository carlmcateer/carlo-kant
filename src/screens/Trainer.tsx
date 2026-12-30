import { useEffect, useMemo, useReducer, type ReactNode } from "react";
import { Bar } from "../components/Bar";
import { Board } from "../components/Board";
import { MoveList } from "../components/MoveList";
import { START_FEN, moveLabel, toSan } from "../chess/positions";
import { book } from "../data";
import type { Line, Opening } from "../data/types";
import { isLearned, learnedMoves, lineStatus, recordLine } from "../progress/progress";
import { store, useProgress } from "../progress/store";
import {
  backTarget,
  createLesson,
  currentPhase,
  isDone,
  isMyTurn,
  reduce,
  resumePhase,
  startPhase,
  type Action,
  type Session,
} from "../trainer/session";

const stageNames = { watch: "Watch", guided: "Guided", memory: "From memory" };

type Props = { opening: Opening; line: Line; fromStart: boolean };

export function Trainer({ opening, line, fromStart }: Props) {
  const progress = useProgress();
  const learned = isLearned(progress, line);
  const lesson = useMemo(() => createLesson(line, opening.side, book), [line, opening]);
  const [session, dispatch] = useReducer(
    (s: Session, action: Action) => reduce(lesson, s, action),
    null,
    () => {
      const known = progress.lines[line.id]?.known ?? 0;
      return startPhase(lesson, fromStart ? 0 : resumePhase(lesson, known, learnedMoves(progress, line.id)));
    },
  );

  const phase = currentPhase(lesson, session);
  const done = isDone(lesson, session);
  const myTurn = isMyTurn(lesson, session);
  const playing = phase.kind !== "watch";
  const { ply, feedback, hint, clean } = session;
  const next = lesson.steps[ply];
  const last = lesson.steps[ply - 1];
  const canBack = backTarget(lesson, session) !== null;

  // The opponent answers after a short pause, long enough to see my own move land.
  useEffect(() => {
    if (!playing || done || myTurn) return;
    const timer = setTimeout(() => dispatch({ type: "opponent" }), 700);
    return () => clearTimeout(timer);
  }, [playing, done, myTurn, ply]);

  useEffect(() => {
    store.update((p) => recordLine(p, line.id, {}, new Date()));
  }, [line]);

  const partFinished = done && phase.kind === "memory" && !phase.replay;
  const lineFinished = done && phase.fullRun && clean;
  useEffect(() => {
    if (!partFinished && !lineFinished) return;
    const change = { known: phase.to, learned: lineFinished ? phase.to : 0 };
    store.update((p) => recordLine(p, line.id, change, new Date()));
  }, [partFinished, lineFinished, phase, line]);

  function onMove(from: string, to: string): boolean {
    const san = toSan(next!.before, from, to, next!.san);
    if (san === null) return false;
    dispatch({ type: "play", san });
    return san === next!.san;
  }

  const wrong = feedback?.kind === "wrong";
  const showArrow = myTurn && (phase.kind === "guided" || wrong);
  const hints = myTurn && next ? [next.from, next.to].slice(0, hint) : [];
  const note = (index: number) => line.moves[index]!.note;

  const stage = phase.fullRun ? "Full line from memory" : phase.replay ? "From memory, from move 1" : stageNames[phase.kind];
  const detail = phase.fullRun ? stage : `Part ${phase.chunk + 1} of ${lesson.chunkCount} · ${stage}`;

  const button = (label: string, action: Action, primary = false, disabled = false) => (
    <button type="button" className={primary ? "primary" : undefined} onClick={() => dispatch(action)} disabled={disabled}>
      {label}
    </button>
  );

  let text: ReactNode;
  let controls: ReactNode;

  if (done && playing) {
    const isLast = session.phase === lesson.phases.length - 1;
    if (!isLast) {
      const upcoming = lesson.phases[session.phase + 1]!;
      const [message, label] =
        upcoming.kind === "memory" && !upcoming.replay
          ? ["Now play the same moves without the arrows.", "Play from memory"]
          : upcoming.kind === "memory"
            ? ["Now put the parts together and play from move 1.", "Play from move 1"]
            : ["Next, watch the moves that follow.", `Watch part ${upcoming.chunk + 1}`];
      text = (
        <>
          <h2>{clean ? "Well played" : "Done"}</h2>
          <p>{message}</p>
          <p className="muted">
            {moveLabel(ply - 1, last!.san)}: {note(ply - 1)}
          </p>
        </>
      );
      controls = (
        <>
          {button("Again", { type: "restart" })}
          {button(label, { type: "continue" }, true)}
        </>
      );
    } else {
      const following = opening.lines.find((l) => lineStatus(progress, opening, l) === "learning");
      text = (
        <>
          <h2 className={clean ? "good" : undefined}>{clean ? "Line learned" : "Nearly there"}</h2>
          {clean ? (
            <>
              <p>
                <strong>What next?</strong> {line.planAfter}
              </p>
              <p className="muted">Its positions are now in Review.</p>
            </>
          ) : (
            <p>
              You finished the line with a mistake or a hint.{" "}
              {learned ? "Try for a clean run." : "One clean run marks it as learned."}
            </p>
          )}
        </>
      );
      controls = clean ? (
        <>
          {button("Again", { type: "restart" })}
          <a className="button primary" href={following ? `#/line/${following.id}` : "#/review"}>
            {following ? "Next line" : "Review"}
          </a>
        </>
      ) : (
        button("Try again", { type: "restart" }, true)
      );
    }
  } else if (!playing) {
    text = last ? (
      <>
        <h2>{moveLabel(ply - 1, last.san)}</h2>
        <p>{note(ply - 1)}</p>
      </>
    ) : (
      <>
        <h2>{line.name}</h2>
        <p>{opening.summary}</p>
      </>
    );
    controls = (
      <>
        {button("Back", { type: "back" }, false, !canBack)}
        {done ? button("Now you play", { type: "continue" }, true) : button("Next", { type: "next" }, true)}
      </>
    );
  } else {
    if (wrong) {
      text = (
        <>
          <h2 className="bad">Not {feedback.played}</h2>
          <p>
            Play <strong>{next!.san}</strong>. {note(ply)}
          </p>
        </>
      );
    } else if (feedback?.kind === "other-line") {
      text = (
        <>
          <h2>Right move, different line</h2>
          <p>
            {feedback.played} belongs to the {feedback.source}. Find the move for the {line.name}. This does not count
            as a mistake.
          </p>
        </>
      );
    } else if (myTurn && phase.kind === "guided") {
      text = (
        <>
          <h2>Your move: {next!.san}</h2>
          <p>{note(ply)}</p>
        </>
      );
    } else {
      // From memory, or waiting for the opponent: explain only moves that have been played.
      text = (
        <>
          <h2>{myTurn ? "Your move" : last ? moveLabel(ply - 1, last.san) : "Your opponent starts"}</h2>
          {hint > 0 && <p>{hint === 1 ? "Move the highlighted piece." : "Move it to the highlighted square."}</p>}
          {last && (
            <p className={myTurn ? "muted" : undefined}>
              {myTurn && `${moveLabel(ply - 1, last.san)}: `}
              {note(ply - 1)}
            </p>
          )}
        </>
      );
    }
    controls = (
      <>
        {button("Restart", { type: "restart" })}
        {button("Back", { type: "back" }, false, !canBack)}
        {phase.kind === "memory" && button("Hint", { type: "hint" }, false, !myTurn || wrong || hint === 2)}
      </>
    );
  }

  return (
    <main className="trainer">
      <Bar back={`#/opening/${opening.id}`} backLabel={opening.name} title={line.name} detail={detail} />
      <div className="board">
        <Board
          fen={last?.fen ?? START_FEN}
          side={opening.side}
          lastMove={last}
          arrow={showArrow ? next : undefined}
          hints={hints}
          onMove={playing && myTurn ? onMove : undefined}
        />
      </div>
      <section className="panel">
        <MoveList sans={lesson.steps.slice(0, ply).map((step) => step.san)} />
        <div className="note" aria-live="polite">
          {text}
        </div>
        <div className="controls">{controls}</div>
      </section>
    </main>
  );
}
