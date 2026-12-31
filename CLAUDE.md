# Carlo Kant

A chess trainer for the phone, built with React, TypeScript and Vite. It is a static site with no server and no engine.
README.md explains how to add lines, tactics, palettes and Carlo's sayings. Keep it up to date when any of that changes.

## Commands

```sh
npm run dev
npm test             # everything; "npx vitest run src/data" for one folder
npm run build        # type-checks first
npm run evals        # after adding or changing a line; asks Lichess for missing scores
```

Pushing to `main` publishes the live site. Work on a branch unless told otherwise, and never push without being asked.

## How it fits together

- `src/data/` holds all the chess content. `courses` is `openings` plus `tactics`. Anything that covers all the content
  uses `courses`; only the home screen and tests need the two lists apart.
- `src/chess/positions.ts` replays lines and builds the "book": every position where it is the learner's move.
- `src/trainer/session.ts` is the lesson, as pure functions: parts, then watch, guided, from memory, full run.
- `src/review/` schedules positions, and `src/why/` the "Ask me why" questions. Both use the cards in `src/progress/`.
- `src/screens/` are the pages, chosen by the address after `#` in `src/App.tsx`.
- `src/components/Board.tsx` is the only file that knows about react-chessboard's board.

A move's place in its line decides whose move it is: even is White, odd is Black. So every line begins with White to move,
including those with a `start` position.

## Rules that protect saved progress

Progress lives only in the learner's browser, so a mistake here cannot be undone.

- Never change or reuse a line's `id`.
- Never rename the storage keys in `src/progress/store.ts`, even though they use the app's old name.
- To change the shape of `Progress`, raise `VERSION` and convert older data in `parseProgress`, with a test.
- Lines may be made longer. Changing earlier moves leaves learners with cards for the old positions.

## Chess content

- Check new lines with a real engine, not from memory. The learner's move should be the best one or close to it. List
  moves that are about as good in `alsoGood`, because every other move is marked wrong. A shallow search can mislead, so
  compare it with the scores in `src/data/evals.json`.
- The opponent's moves should be ones a person would play. If one is a mistake, say so.
- Notes and "Ask me why" answers must be true on the board in front of the learner. Check each claim: what is attacked,
  guarded, pinned or blocked.
- `notWhy` answers must be false, not just less important, and about as long as the right answer. The longest answer must
  not give it away; a test checks this.
- If several lines share a move, write its `notWhy` in one line only.
- Check names, dates and moves of real games against a source.

## Style

- Text is for beginners: short, plain sentences, British spelling, "you" for the learner. Black's moves are written `...Nf6`.
- Comments say why, in one plain sentence. Most code needs none.
- Colours come from the variables set by `src/theme/palettes.ts`, not written directly in the CSS. The
  evaluation bar is the exception: its black and white stand for the two sides.
- Animations go at the end of `src/styles.css` and must stop when animations are turned off.
- A lesson must fit a 375 × 667 screen without scrolling. Check long notes at that size.
- The desktop layout is one block in `src/styles.css`, for landscape windows of at least 1000 × 600. Phones never reach it, so
  desktop changes belong there. Check it at 1000 × 600 and 1440 × 900.
- Avoid new dependencies.
