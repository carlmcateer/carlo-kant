import { useState } from "react";
import { Bar } from "../components/Bar";
import { Board } from "../components/Board";
import { questions } from "../data";
import { store, useProgress } from "../progress/store";
import { Carlo } from "../teacher/Carlo";
import { timeUntil } from "../timeUntil";
import { useNow } from "../useNow";
import { answer, nextDue, openQuestions, pickRound, shuffle, type Question } from "../why/questions";

const newRound = () => pickRound(store.get(), questions, new Date());

/** Carlo shows a move, and you pick the reason for it. */
export function Why() {
  const [round, setRound] = useState(newRound);
  const [at, setAt] = useState(0);
  const [score, setScore] = useState(0);
  const question = round[at];

  if (!question) {
    return (
      <Finished
        asked={round.length}
        score={score}
        onAgain={() => {
          setRound(newRound());
          setAt(0);
          setScore(0);
        }}
      />
    );
  }
  return (
    <Ask
      key={question.id}
      question={question}
      detail={`Question ${at + 1} of ${round.length}`}
      isLast={at === round.length - 1}
      onAnswer={(right) => {
        store.update((p) => answer(p, question, right, new Date()));
        if (right) setScore(score + 1);
      }}
      onNext={() => setAt(at + 1)}
    />
  );
}

type AskProps = {
  question: Question;
  detail: string;
  isLast: boolean;
  onAnswer: (right: boolean) => void;
  onNext: () => void;
};

function Ask({ question, detail, isLast, onAnswer, onNext }: AskProps) {
  const [options] = useState(() => shuffle([question.reason, ...question.notWhy]));
  const [choice, setChoice] = useState<string | null>(null);
  const right = choice === question.reason;
  // Once answered, only the reason and your own pick are worth reading.
  const shown = choice === null ? options : options.filter((option) => option === question.reason || option === choice);

  function choose(option: string) {
    setChoice(option);
    onAnswer(option === question.reason);
  }

  return (
    <main className="trainer asking">
      <Bar back="#/" backLabel="Home" title="Ask me why" detail={detail} />
      <div className="board">
        <Board fen={question.fen} side={question.side} lastMove={question.lastMove} />
      </div>
      <section className="panel">
        <div className="note">
          <Carlo mood={choice === null ? "think" : right ? "happy" : "oops"} says={`${question.id} ${choice}`}>
            {choice === null ? (
              <h2>Why {question.label}?</h2>
            ) : right ? (
              <h2 className="good">That's the reason.</h2>
            ) : (
              <h2 className="bad">Not quite.</h2>
            )}
          </Carlo>
        </div>
        <ul className="answers">
          {shown.map((option) => (
            <li key={option}>
              {choice === null ? (
                <button type="button" onClick={() => choose(option)}>
                  {option}
                </button>
              ) : option === question.reason ? (
                <p className="right">
                  <strong className="good">✓ Right:</strong> {option}
                </p>
              ) : (
                <p className="muted">
                  <strong className="bad">✗ Wrong:</strong> {option}
                </p>
              )}
            </li>
          ))}
        </ul>
        <div className="controls">
          <button type="button" className="primary" onClick={onNext} disabled={choice === null}>
            {isLast ? "See your score" : "Next"}
          </button>
        </div>
      </section>
    </main>
  );
}

function Finished({ asked, score, onAgain }: { asked: number; score: number; onAgain: () => void }) {
  const progress = useProgress();
  const now = useNow();
  const more = pickRound(progress, questions, now).length > 0;
  const next = nextDue(progress, questions);
  const none = openQuestions(progress, questions).length === 0;

  return (
    <main className="page">
      <Bar back="#/" backLabel="Home" title="Ask me why" />
      <Carlo className="big" says={`${asked} ${score} ${more}`} mood={asked > 0 && score === asked ? "happy" : "calm"}>
        {asked > 0 && (
          <h2>
            {score} out of {asked}. {score === asked ? "Bravo!" : "Good work."}
          </h2>
        )}
        {none ? (
          <p>Finish the first part of a line, and I'll ask you the reasons for its moves here.</p>
        ) : more ? (
          <p>{asked > 0 && score < asked ? "I'll ask you the ones you missed again soon." : "I have more questions for you."}</p>
        ) : (
          next && <p>That's all for now. My next question is ready {timeUntil(next, now)}.</p>
        )}
      </Carlo>
      <div className="actions">
        {more && (
          <button type="button" className="primary" onClick={onAgain}>
            Keep going
          </button>
        )}
        <a className={more ? "button" : "button primary"} href="#/">
          Home
        </a>
      </div>
    </main>
  );
}
