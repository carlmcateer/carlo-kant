import { describe, expect, it } from "vitest";
import { book, courses, openings, tactics } from "../data";
import { gradeCard, newCard } from "../review/cards";
import { addMissingCards, emptyProgress, isTaught, lineStatus, lineToContinue, parseProgress, recordLine } from "./progress";
import { OLD_STORAGE_KEY, STORAGE_KEY, UNREADABLE_KEY, createStore } from "./store";

const now = new Date("2026-01-01T12:00:00Z");
const later = new Date("2026-01-02T12:00:00Z");
const italian = openings.find((o) => o.id === "italian")!;
const caro = openings.find((o) => o.id === "caro-kann")!;
const main = italian.lines[0]!;
const all = (line: { moves: unknown[] }) => ({ learned: line.moves.length });

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

describe("unlocking", () => {
  const statuses = (p = emptyProgress()) => italian.lines.slice(0, 3).map((line) => lineStatus(p, italian, line));

  it("opens only the main line at first", () => {
    expect(statuses()).toEqual(["learning", "locked", "locked"]);
  });

  it("opens an opening's other lines once its main line is learned", () => {
    const p = recordLine(emptyProgress(), main.id, all(main), now);
    expect(statuses(p)).toEqual(["learned", "learning", "learning"]);
    expect(lineStatus(p, caro, caro.lines[1]!)).toBe("locked");
  });

  it("opens everything with the setting", () => {
    expect(statuses({ ...emptyProgress(), settings: { unlockAll: true } })).toEqual(["learning", "learning", "learning"]);
  });
});

describe("continue", () => {
  it("starts with the first line, then follows the line played last", () => {
    let p = emptyProgress();
    expect(lineToContinue(p, openings)?.line).toBe(main);
    p = recordLine(p, main.id, {}, now);
    p = recordLine(p, caro.lines[0]!.id, {}, later);
    expect(lineToContinue(p, openings)?.line).toBe(caro.lines[0]);
    p = recordLine(p, caro.lines[0]!.id, all(caro.lines[0]!), later);
    expect(lineToContinue(p, openings)?.line).toBe(main);
  });

  it("offers the openings before the tactics", () => {
    const p = openings.flatMap((o) => o.lines).reduce((q, l) => recordLine(q, l.id, all(l), now), emptyProgress());
    expect(lineToContinue(p, courses)?.line).toBe(tactics[0]!.lines[0]);
  });

  it("offers nothing once every line is learned", () => {
    const p = openings.flatMap((o) => o.lines).reduce((q, l) => recordLine(q, l.id, all(l), now), emptyProgress());
    expect(lineToContinue(p, openings)).toBeNull();
  });
});

describe("saving", () => {
  it("never takes progress away when a line is practised again", () => {
    const p = recordLine(emptyProgress(), main.id, { known: 19, learned: 19 }, now);
    expect(recordLine(p, main.id, { known: 7 }, later).lines[main.id]).toEqual({
      known: 19, learned: 19, lastPlayed: later.toISOString(),
    });
  });

  it("survives a refresh, and an export restores it in another browser", () => {
    const storage = memoryStorage();
    const first = createStore(storage);
    first.update((p) => recordLine(p, main.id, { known: 19, learned: 19 }, now));
    expect(Object.keys(first.get().cards)).toHaveLength(10);
    expect(createStore(storage).get()).toEqual(first.get());

    const exported = JSON.stringify(first.get(), null, 2);
    const other = createStore(memoryStorage());
    other.update(() => parseProgress(exported));
    expect(other.get()).toEqual(first.get());
  });

  it("keeps a copy of saved data it cannot read", () => {
    const storage = memoryStorage({ [STORAGE_KEY]: "{broken" });
    expect(createStore(storage).get()).toEqual(emptyProgress());
    expect(storage.data.get(UNREADABLE_KEY)).toBe("{broken");
  });

  it("carries on without saving when storage is full or blocked", () => {
    const full = { getItem: () => null, setItem: () => { throw new Error("full"); } };
    const store = createStore(full);
    store.update((p) => recordLine(p, main.id, { known: 7 }, now));
    expect(store.canSave()).toBe(false);
    expect(store.get().lines[main.id]?.known).toBe(7);
    expect(createStore(null).canSave()).toBe(false);
  });
});

describe("importing", () => {
  const good = emptyProgress();
  it.each([
    ["not JSON", "hello"],
    ["another kind of file", "[]"],
    ["no version", JSON.stringify({ ...good, version: undefined })],
    ["an unknown old version", JSON.stringify({ ...good, version: 0 })],
    ["bad settings", JSON.stringify({ ...good, settings: {} })],
    ["bad line progress", JSON.stringify({ ...good, lines: { a: { known: -1, learned: 0, lastPlayed: "2026-01-01" } } })],
    ["a bad card", JSON.stringify({ ...good, cards: { a: { dueAt: "never", lastReviewAt: null } } })],
  ])("rejects %s", (_, text) => {
    expect(() => parseProgress(text)).toThrow(/damaged/);
  });

  it("explains that data from a newer version cannot be read", () => {
    expect(() => parseProgress(JSON.stringify({ ...good, version: 3 }))).toThrow(/newer version/);
  });
});

describe("extended lines", () => {
  const p = addMissingCards(recordLine(emptyProgress(), main.id, { known: 19, learned: 19 }, now), book, now);

  it("goes back to learning, without locking the opening's other lines", () => {
    expect(lineStatus(p, italian, main)).toBe("learning");
    expect(lineStatus(p, italian, italian.lines[1]!)).toBe("learning");
    expect(lineToContinue(p, openings)?.line).toBe(main);
  });

  it("only reviews moves that were taught, then adds the rest once the line is learned again", () => {
    expect(Object.keys(p.cards)).toHaveLength(10);
    const taught = [...book.values()].flatMap((position) => position.moves).filter((move) => isTaught(p, move));
    expect(Math.max(...taught.map((move) => move.index))).toBe(18);
    const full = addMissingCards(recordLine(p, main.id, all(main), later), book, later);
    expect(Object.keys(full.cards)).toHaveLength(Math.ceil(main.moves.length / 2));
    expect(full.cards).toMatchObject(p.cards);
  });
});

describe("version 1 progress", () => {
  const card = gradeCard(newCard(now), "good", now);
  const start = "white:rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -";
  const old = JSON.stringify({
    version: 1,
    settings: { unlockAll: true },
    lines: {
      "italian-giuoco-pianissimo": { chunksDone: 3, learned: true, lastPlayed: now.toISOString() },
      "caro-kann-classical": { chunksDone: 2, learned: false, lastPlayed: later.toISOString() },
      "kings-indian-samisch": { chunksDone: 0, learned: false, lastPlayed: now.toISOString() },
    },
    cards: { [start]: card },
  });

  it("keeps learned lines, finished parts, settings and review dates", () => {
    expect(parseProgress(old)).toEqual({
      version: 2,
      settings: { unlockAll: true },
      lines: {
        "italian-giuoco-pianissimo": { known: 19, learned: 19, lastPlayed: now.toISOString() },
        "caro-kann-classical": { known: 14, learned: 0, lastPlayed: later.toISOString() },
        "kings-indian-samisch": { known: 0, learned: 0, lastPlayed: now.toISOString() },
      },
      cards: { [start]: card },
    });
  });

  it("is picked up on the first visit and left untouched", () => {
    const storage = memoryStorage({ [OLD_STORAGE_KEY]: old });
    const store = createStore(storage);
    expect(Object.keys(store.get().cards)).toHaveLength(10);
    expect(store.get().cards[start]).toEqual(card);
    store.update((p) => recordLine(p, main.id, all(main), later));
    expect(storage.data.get(OLD_STORAGE_KEY)).toBe(old);
    expect(createStore(storage).get()).toEqual(store.get());
  });

  it("is rejected if it is damaged", () => {
    expect(() => parseProgress(old.replace('"chunksDone":3', '"chunksDone":-3'))).toThrow(/damaged/);
    expect(() => parseProgress(old.replace('"learned":true', '"learned":"yes"'))).toThrow(/damaged/);
  });
});
