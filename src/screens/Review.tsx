import { useState } from "react";
import { Bar } from "../components/Bar";
import { Board } from "../components/Board";
import { EvalBar, Score } from "../components/EvalBar";
import { Carlo } from "../teacher/Carlo";
import { moveSource, toSan, type BookMove } from "../chess/positions";
import { book } from "../data";
import { store, useProgress } from "../progress/store";
import { gradeCard, gradeFor, type Grade } from "../review/cards";
import { dueCards, judge, pickNext, reviewCards, type ReviewCard } from "../review/queue";
import { timeUntil } from "../timeUntil";
import { useNow } from "../useNow";

function pick(): ReviewCard | null {
  return pickNext(dueCards(store.get(), book, new Date()));
}

export function Review() {
  const progress = useProgress();
  const now = useNow();
  const [current, setCurrent] = useState(pick);
  const [round, setRound] = useState(0);
  const due = dueCards(progress, book, now).length;

  function next() {
    setCurrent(pick());
    setRound(round + 1);
  }

  if (current) return <Question key={round} question={current} due={due} onNext={next} />;

  const upcoming = reviewCards(progress, book)[0];
  return (
    <main className="page">
      <Bar back="#/" backLabel="Home" title="Review" />
      <Carlo className="big" says={due} mood={due > 0 || !upcoming ? "calm" : "happy"}>
        {due > 0 ? (
          <p>{due === 1 ? "A position is" : `${due} positions are`} ready to review.</p>
        ) : upcoming ? (
          <p>All caught up. Your next review is {timeUntil(new Date(upcoming.card.dueAt), now)}.</p>
        ) : (
          <p>Nothing to review yet. Once you learn a line, I'll ask you about it here.</p>
        )}
      </Carlo>
      {due > 0 && (
        <div className="actions">
          <button type="button" className="primary" onClick={next}>
            Keep going ({due} due)
          </button>
        </div>
      )}
    </main>
  );
}

type QuestionProps = { question: ReviewCard; due: number; onNext: () => void };

function Question({ question, due, onNext }: QuestionProps) {
  const { position, accepted } = question;
  const [hint, setHint] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const [otherLine, setOtherLine] = useState<BookMove | null>(null);
  const [alsoGood, setAlsoGood] = useState<string | null>(null);
  const [solved, setSolved] = useState<BookMove | null>(null);
  const fen = solved?.fen ?? position.fen;
  const answer = accepted[0]!;
  const openingNames = [...new Set(accepted.map((move) => move.openingName))];
  const severalAnswers = accepted.some((move) => move.san !== answer.san);

  function save(grade: Grade) {
    store.update((p) => {
      const card = p.cards[position.id];
      // The card is gone if progress was reset or replaced in another tab.
      if (!card) return p;
      return { ...p, cards: { ...p.cards, [position.id]: gradeCard(card, grade, new Date()) } };
    });
  }

  function onMove(from: string, to: string): boolean {
    const san = toSan(position.fen, from, to, answer.san);
    if (san === null) return false;
    const verdict = judge(question, san);
    if (verdict.kind === "correct") {
      if (wrong === null) save(gradeFor({ wrong: false, hinted: hint > 0 }));
      setSolved(verdict.move);
      return true;
    }
    if (wrong !== null) return false;
    setOtherLine(verdict.kind === "other-line" ? verdict.move : null);
    setAlsoGood(verdict.kind === "also-good" ? san : null);
    if (verdict.kind === "wrong") {
      save(gradeFor({ wrong: true, hinted: hint > 0 }));
      setWrong(san);
    }
    return false;
  }

  return (
    <main className="trainer">
      <Bar back="#/" backLabel="Home" title="Review" detail={`${due} due · ${openingNames.length > 1 ? `${openingNames.length} openings` : openingNames[0]}`}>
        <Score fen={fen} />
      </Bar>
      <div className={wrong !== null && !solved ? "board shake" : "board"}>
        <Board
          fen={fen}
          side={position.side}
          lastMove={solved ?? position.lastMove}
          arrow={wrong !== null && !solved ? answer : undefined}
          hints={solved ? [] : [answer.from, answer.to].slice(0, hint)}
          praise={solved?.to}
          onMove={solved ? undefined : onMove}
        />
        <EvalBar fen={fen} side={position.side} />
      </div>
      <section className="panel">
        <div className="note">
          <Carlo
            mood={solved ? "happy" : wrong !== null ? "oops" : otherLine || alsoGood !== null || hint > 0 ? "think" : "calm"}
            says={`${solved?.san} ${wrong} ${otherLine?.san} ${alsoGood} ${hint}`}
          >
            {solved ? (
              <>
                <h2 className={wrong === null ? "good" : undefined}>
                  {wrong === null ? `Correct: ${solved.san}.` : `${solved.san}.`}
                </h2>
                <p>{solved.note}</p>
                {wrong !== null && <p className="muted">I'll ask you this one again soon.</p>}
              </>
            ) : wrong !== null ? (
              <>
                <h2 className="bad">Not {wrong}.</h2>
                <p>
                  Play <strong>{answer.san}</strong>. {answer.note}
                </p>
              </>
            ) : otherLine ? (
              <>
                <h2>Right move, different line.</h2>
                <p>
                  {otherLine.san} belongs to the {moveSource(otherLine, openingNames)}, which you have not learned yet. Try again. This does
                  not count as a mistake.
                </p>
              </>
            ) : alsoGood !== null ? (
              <>
                <h2>{alsoGood} is good too.</h2>
                <p>Your lines play a different move here. Can you find it? This does not count as a mistake.</p>
              </>
            ) : (
              <>
                <h2>Your move</h2>
                <p>
                  {hint === 0
                    ? `You play ${position.side === "white" ? "White" : "Black"}. ${severalAnswers ? "Your lines have more than one right move here." : "Find the move from your lines."}`
                    : hint === 1
                      ? "Move the highlighted piece."
                      : "Move it to the highlighted square."}
                </p>
              </>
            )}
          </Carlo>
        </div>
        <div className="controls">
          {solved ? (
            <button type="button" className="primary" onClick={onNext}>
              Next
            </button>
          ) : (
            <button type="button" onClick={() => setHint(hint + 1)} disabled={wrong !== null || hint === 2}>
              Hint
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
