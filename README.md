# Caro-Cant

A chess opening trainer for your phone: https://carlmcateer.github.io/caro-cant/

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

To add an opening, copy one of the files, then add it to the list in `src/data/index.ts`.
