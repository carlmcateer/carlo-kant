import { useState } from "react";
import { Bar } from "../components/Bar";
import { emptyProgress, parseProgress, type Progress } from "../progress/progress";
import { store, useProgress } from "../progress/store";
import { changeLook, useLook, useMotion, type Look } from "../theme/look";
import { palettes } from "../theme/palettes";

const modes: [Look["mode"], string][] = [
  ["device", "Match device"],
  ["light", "Light"],
  ["dark", "Dark"],
];

function download(progress: Progress) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(progress, null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `carlo-kant-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

const learnedCount = (p: Progress) => Object.values(p.lines).filter((line) => line.learned > 0).length;
const lines = (count: number) => `${count} learned ${count === 1 ? "line" : "lines"}`;

export function Settings() {
  const progress = useProgress();
  const look = useLook();
  const moving = useMotion();
  const [pending, setPending] = useState<{ kind: "import"; progress: Progress } | { kind: "reset" } | null>(null);
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);

  async function choose(file: File | undefined) {
    if (!file) return;
    setPending(null);
    setMessage(null);
    try {
      setPending({ kind: "import", progress: parseProgress(await file.text()) });
    } catch (error) {
      setMessage({ text: `${(error as Error).message} Nothing was changed.`, bad: true });
    }
  }

  function confirm() {
    if (!pending) return;
    const next = pending.kind === "import" ? pending.progress : emptyProgress();
    store.update(() => next);
    setMessage({ text: pending.kind === "import" ? "Progress imported." : "Progress reset." });
    setPending(null);
  }

  return (
    <main className="page">
      <Bar back="#/" backLabel="Home" title="Settings" />

      <h2 id="colours">Colours</h2>
      <div className="palettes" role="radiogroup" aria-labelledby="colours">
        {palettes.map(({ id, name, board, light, dark }) => (
          <label key={id} className="choice">
            <input type="radio" name="palette" checked={look.palette === id} onChange={() => changeLook({ palette: id })} />
            <svg viewBox="0 0 4 2" aria-hidden="true">
              <rect width="4" height="2" fill={board.light} />
              <path d="M1 0h1v1h-1zM0 1h1v1h-1zM2 1h1v1h-1z" fill={board.dark} />
              <rect x="3" width="1" height="2" style={{ fill: `light-dark(${light.accent}, ${dark.accent})` }} />
            </svg>
            <span>{name}</span>
          </label>
        ))}
      </div>
      <div className="modes" role="radiogroup" aria-label="Light or dark">
        {modes.map(([mode, name]) => (
          <label key={mode} className="choice">
            <input type="radio" name="mode" checked={look.mode === mode} onChange={() => changeLook({ mode })} />
            <span>{name}</span>
          </label>
        ))}
      </div>
      <label className="row switch">
        <input type="checkbox" checked={moving} onChange={(e) => changeLook({ animate: e.target.checked })} />
        <span>
          <strong>Animations</strong>
          <span>Sliding pieces, Carlo's reactions and a little confetti.</span>
        </span>
      </label>

      <h2>Lessons</h2>
      <label className="row switch">
        <input type="checkbox" checked={look.evalBar} onChange={(e) => changeLook({ evalBar: e.target.checked })} />
        <span>
          <strong>Evaluation bar</strong>
          <span>Shows who a chess engine prefers. +1.0 is like White being a pawn ahead, and -1.0 is the same for Black.</span>
        </span>
      </label>
      <label className="row switch">
        <input
          type="checkbox"
          checked={progress.settings.unlockAll}
          onChange={(e) => {
            const unlockAll = e.target.checked;
            store.update((p) => ({ ...p, settings: { ...p.settings, unlockAll } }));
          }}
        />
        <span>
          <strong>Unlock all lines</strong>
          <span>Play any line without learning the main line first.</span>
        </span>
      </label>

      <h2>Your progress</h2>
      <p>Progress is saved in this browser only. Export it to keep a copy or move it to another device.</p>
      <div className="actions">
        <button type="button" onClick={() => download(progress)}>
          Export progress
        </button>
        <label className="button">
          Import progress
          <input
            type="file"
            accept=".json,application/json"
            className="visually-hidden"
            onChange={(e) => {
              void choose(e.target.files?.[0]);
              e.target.value = ""; // so the same file can be chosen again
            }}
          />
        </label>
        <button
          type="button"
          className="danger"
          onClick={() => {
            setMessage(null);
            setPending({ kind: "reset" });
          }}
        >
          Reset progress
        </button>
      </div>

      <div aria-live="polite">
        {pending && (
          <section className="confirm">
            <p>
              {pending.kind === "import"
                ? `Replace your progress (${lines(learnedCount(progress))}) with this file (${lines(learnedCount(pending.progress))})?`
                : `Delete all your progress (${lines(learnedCount(progress))}), and lock the lines again? This cannot be undone. Your colours stay as they are.`}
            </p>
            <div className="controls">
              <button type="button" onClick={() => setPending(null)}>
                Cancel
              </button>
              <button type="button" className={pending.kind === "reset" ? "danger" : "primary"} onClick={confirm}>
                {pending.kind === "import" ? "Replace" : "Delete"}
              </button>
            </div>
          </section>
        )}
        {message && <p className={message.bad ? "message bad" : "message"}>{message.text}</p>}
      </div>
    </main>
  );
}
