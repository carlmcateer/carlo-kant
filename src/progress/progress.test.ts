import { describe, expect, it } from "vitest";
import { openings } from "../data";
import { emptyProgress, lineStatus, lineToContinue, parseProgress, recordLine } from "./progress";
import { STORAGE_KEY, UNREADABLE_KEY, createStore } from "./store";

const now = new Date("2026-01-01T12:00:00Z");
const later = new Date("2026-01-02T12:00:00Z");
const [italian, caro] = openings as [(typeof openings)[0], (typeof openings)[0]];
const main = italian.lines[0]!;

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
    const p = recordLine(emptyProgress(), main.id, { learned: true }, now);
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
    p = recordLine(p, caro.lines[0]!.id, { learned: true }, later);
    expect(lineToContinue(p, openings)?.line).toBe(main);
  });

  it("offers nothing once every line is learned", () => {
    const p = openings.flatMap((o) => o.lines).reduce((q, l) => recordLine(q, l.id, { learned: true }, now), emptyProgress());
    expect(lineToContinue(p, openings)).toBeNull();
  });
});

describe("saving", () => {
  it("never takes progress away when a line is practised again", () => {
    const p = recordLine(emptyProgress(), main.id, { chunksDone: 3, learned: true }, now);
    expect(recordLine(p, main.id, { chunksDone: 1 }, later).lines[main.id]).toEqual({
      chunksDone: 3, learned: true, lastPlayed: later.toISOString(),
    });
  });

  it("survives a refresh, and an export restores it in another browser", () => {
    const storage = memoryStorage();
    const first = createStore(storage);
    first.update((p) => recordLine(p, main.id, { chunksDone: 3, learned: true }, now));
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
    store.update((p) => recordLine(p, main.id, { chunksDone: 1 }, now));
    expect(store.canSave()).toBe(false);
    expect(store.get().lines[main.id]?.chunksDone).toBe(1);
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
    ["bad line progress", JSON.stringify({ ...good, lines: { a: { chunksDone: -1, learned: true, lastPlayed: "x" } } })],
    ["a bad card", JSON.stringify({ ...good, cards: { a: { dueAt: "never", lastReviewAt: null } } })],
  ])("rejects %s", (_, text) => {
    expect(() => parseProgress(text)).toThrow(/damaged/);
  });

  it("explains that data from a newer version cannot be read", () => {
    expect(() => parseProgress(JSON.stringify({ ...good, version: 2 }))).toThrow(/newer version/);
  });
});
