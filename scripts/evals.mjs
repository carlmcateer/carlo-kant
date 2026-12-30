// Fills src/data/evals.json with an engine score for every position in the lines.
// Run "npm run evals" after adding or changing a line. It only asks for scores that are missing.
import { readFile, writeFile } from "node:fs/promises";
import { runnerImport } from "vite";

const file = new URL("../src/data/evals.json", import.meta.url);
const { module } = await runnerImport("/src/data/index.ts");
const { module: positions } = await runnerImport("/src/chess/positions.ts");

const fens = new Map([[positions.evalKey(positions.START_FEN), positions.START_FEN]]);
for (const opening of module.openings) {
  for (const line of opening.lines) {
    for (const { fen } of positions.replayLine(line)) fens.set(positions.evalKey(fen), fen);
  }
}

/** The Stockfish score that Lichess has stored, in hundredths of a pawn from White's side. A forced mate counts as 100 pawns. */
async function ask(fen) {
  const response = await fetch(`https://lichess.org/api/cloud-eval?${new URLSearchParams({ fen })}`, {
    signal: AbortSignal.timeout(15_000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Lichess answered ${response.status}`);
  const best = (await response.json()).pvs[0];
  return best.cp ?? Math.sign(best.mate) * 10_000;
}

const saved = JSON.parse(await readFile(file, "utf8").catch(() => "{}"));
const scores = {};
const missing = [];
let stopped;
// One request at a time, as Lichess asks.
for (const [key, fen] of fens) {
  if (key in saved) {
    scores[key] = saved[key];
  } else if (!stopped) {
    try {
      const score = await ask(fen);
      if (score === null) missing.push(fen);
      else scores[key] = score;
    } catch (error) {
      stopped = error;
    }
  }
}

await writeFile(file, JSON.stringify(scores, null, 2) + "\n");
console.log(`${Object.keys(scores).length} of ${fens.size} positions have a score.`);
if (missing.length) console.log("Lichess has no score for these, so the bar is hidden there:\n" + missing.join("\n"));
if (stopped) {
  console.error(`Stopped early: ${stopped.message}. Wait a minute and run it again to carry on.`);
  process.exitCode = 1;
}
