# Carlo Kant

A chess trainer for your phone, for openings and tactics: https://carlmcateer.github.io/carlo-kant/

It plays you a line move by move, has you play it with arrows, then from memory. Learned lines come back for review
on a spaced schedule. Progress is saved in your browser. Use Settings to export it or move it to another device.

## Run it

Needs Node 24 or newer.

```sh
npm install
npm run dev     # add "-- --host" to open it from a phone on the same Wi-Fi
npm test
npm run build
```

Every push to `main` runs the tests and publishes the site.

## Add a line

Openings are data. Add an entry to `lines` in one of the files in `src/data/openings/`:

```ts
{
  id: "italian-evans-gambit",
  name: "Evans Gambit",
  moves: [
    { san: "e4", note: "Takes space in the centre." },
    { san: "e5", note: "Black claims an equal share of the centre." },
    // ...both sides' moves, in order
  ],
  planAfter: "What to aim for once the line ends.",
},
```

- Write moves in standard notation, such as `Nf3`, `exd5`, `O-O` or `Qxd8+`.
- Give every move a note.
- Pick a new `id` and never change it afterwards, because saved progress is stored under it.
- The first line of an opening is its main line, which unlocks the others.

Nothing else needs changing. Run `npm test` to check your work: it replays every line and reports illegal moves, missing
notes and repeated ids.

Then run `npm run evals` to fetch the new positions' scores for the evaluation bar. They are Stockfish scores stored by
Lichess, saved in `src/data/evals.json`, so the app needs no chess engine. Without a score, the bar is hidden for that position.
You can add a missing score by hand, from White's side in hundredths of a pawn. The script keeps it.

To have Carlo ask about a move in "Ask me why", give it two wrong answers. The note is the right one:

```ts
{
  san: "h4",
  note: "Threatens h5, which would trap your bishop.",
  notWhy: ["Attacks the bishop on g6.", "Defends the knight on g3."],
},
```

Wrong answers must be false in that position, not just less important. If several lines share the move, write them in one line only.

If another move is about as good, list it with `alsoGood: ["Qd3"]`. Playing it is then not a mistake, and Carlo asks for the
line's own move.

To add an opening, copy one of the files, then add it to the list in `src/data/index.ts`.

## Add a tactic

Tactics work the same way. They live in `src/data/tactics/`, have their own list in `src/data/index.ts` and their own
section on the home screen. Their lines usually begin in the middle of a game, so give them a `start`:

```ts
start: {
  fen: "rnbq1rk1/pppn1ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 3 7",
  note: "What to notice in the position before the first move.",
},
```

It must be White's move there. Moves are numbered from 1, whatever the position.

## Change the look

- Palettes are data too, in `src/theme/palettes.ts`. `npm test` checks each one for contrast, so a palette that is hard to read fails.
- Carlo Kant is drawn as a small grid of letters in `src/teacher/sprite.ts`. What he says between moves is in `src/teacher/lines.ts`, and what he says about each move is that move's note in the opening's data file.
- Everything that moves is at the end of `src/styles.css`, and is turned off by the Animations setting or by the device's "reduce motion" setting.
