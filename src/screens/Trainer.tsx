import { useEffect, useMemo, useReducer, type ReactNode } from "react";
import { Bar } from "../components/Bar";
import { Board } from "../components/Board";
import { EvalBar, Score } from "../components/EvalBar";
import { Confetti } from "../components/Confetti";
import { MoveList } from "../components/MoveList";
import { Carlo } from "../teacher/Carlo";
import { wellDone } from "../teacher/lines";
import type { Mood } from "../teacher/sprite";
import { useMotion } from "../theme/look";
import { isMyMove, moveLabel, toSan } from "../chess/positions";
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
  const moving = useMotion();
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
  const fen = last?.fen ?? next!.before;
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

  const stage = phase.fullRun ? "Full line from memory" : phase.replay ? "Replay from move 1" : stageNames[phase.kind];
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
      const label =
        upcoming.kind === "watch"
          ? `Watch part ${upcoming.chunk + 1}`
          : upcoming.replay
            ? "Play from move 1"
            : "Play from memory";
      text = (
        <>
          <h2>{wellDone(clean, session.phase)}</h2>
          <p>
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
          <h2 className={clean ? "good" : undefined}>{clean ? "Bravo! Line learned." : "Nearly there."}</h2>
          {clean ? (
            <>
              <p>
                <strong>What next?</strong> {line.planAfter}
              </p>
              <p className="muted">I've added its positions to Review.</p>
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
    text = last && ply > phase.from ? (
      <>
        <h2>{moveLabel(ply - 1, last.san)}</h2>
        <p>{note(ply - 1)}</p>
      </>
    ) : (
      <>
        <h2>{phase.chunk === 0 ? line.name : `Part ${phase.chunk + 1}`}</h2>
        <p>
          {phase.chunk === 0
            ? line.start
              ? `${line.start.note} Watch me first.`
              : "Watch me play the first moves. Then it's your turn."
            : `We carry on after ${moveLabel(ply - 1, last!.san)}. Watch the next moves, then it's your turn.`}
        </p>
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
          <h2 className="bad">Not {feedback.played}.</h2>
          <p>
            Play <strong>{next!.san}</strong>. {note(ply)}
          </p>
        </>
      );
    } else if (feedback?.kind === "other-line") {
      text = (
        <>
          <h2>Right move, different line.</h2>
          <p>
            {feedback.played} belongs to the {feedback.source}. Find the move for the {line.name}. This does not count
            as a mistake.
          </p>
        </>
      );
    } else if (feedback?.kind === "also-good") {
      text = (
        <>
          <h2>{feedback.played} is good too.</h2>
          <p>This lesson plays a different move. Can you find it? This does not count as a mistake.</p>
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
          <h2>
            {!myTurn
              ? last
                ? moveLabel(ply - 1, last.san)
                : "Your opponent starts"
              : ["Your move", "Move this piece.", "Move it here."][hint]}
          </h2>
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

  const mood: Mood =
    wrong || (done && playing && !clean && phase.fullRun)
      ? "oops"
      : feedback || hint > 0
        ? "think"
        : playing && (done || (ply > phase.from && !myTurn))
          ? "happy"
          : "calm";
  const justPlayed = playing && last && ply > phase.from && isMyMove(opening.side, ply - 1);

  return (
    <main className={lineFinished ? "trainer finished" : "trainer"}>
      <Bar back={`#/opening/${opening.id}`} backLabel={opening.name} title={line.name} detail={detail}>
        <Score fen={fen} />
      </Bar>
      <div className={wrong ? "board shake" : "board"}>
        <Board
          fen={fen}
          side={opening.side}
          lastMove={last}
          arrow={showArrow ? next : undefined}
          hints={hints}
          praise={justPlayed ? last.to : undefined}
          onMove={playing && myTurn ? onMove : undefined}
        />
        <EvalBar fen={fen} side={opening.side} />
        {lineFinished && moving && <Confetti />}
      </div>
      <section className="panel">
        <MoveList sans={lesson.steps.slice(0, ply).map((step) => step.san)} />
        <div className="note">
          <Carlo mood={mood} says={`${session.phase} ${ply} ${feedback?.kind} ${hint} ${myTurn}`}>
            {text}
          </Carlo>
        </div>
        <div className="controls">{controls}</div>
      </section>
    </main>
  );
}
