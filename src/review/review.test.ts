import { describe, expect, it } from "vitest";
import type { Opening } from "../data/types";
import { book, courses } from "../data";
import { buildBook, positionId } from "../chess/positions";
import { addMissingCards, emptyProgress, recordLine } from "../progress/progress";
import { gradeCard, gradeFor, newCard } from "./cards";
import { dueCards, judge, pickNext, reviewCards } from "./queue";

const now = new Date("2026-01-01T12:00:00Z");
const later = new Date("2026-01-01T12:05:00Z");

const move = (san: string) => ({ san, note: "x" });
const line = (id: string, sans: string) => ({ id, name: id, planAfter: "x", moves: sans.split(" ").map(move) });
// a and b differ at move 2. c reaches a's final position by another move order.
const made: Opening = {
  id: "o", name: "O", side: "white", summary: "x",
  lines: [
    line("a", "e4 e5 Nf3 Nc6 Bc4 Bc5 d3"),
    line("b", "e4 e5 Bc4"),
    line("c", "e4 e5 Bc4 Bc5 Nf3 Nc6 d3"),
  ],
};
const madeBook = buildBook([made]);
const learn = (ids: string[], p = emptyProgress(), b = madeBook, at = now) =>
  addMissingCards(ids.reduce((q, id) => recordLine(q, id, { learned: 99 }, at), p), b, at);

describe("cards", () => {
  it("makes no cards before a line is learned", () => {
    const p = addMissingCards(recordLine(emptyProgress(), "a", { known: 1 }, now), madeBook, now);
    expect(p.cards).toEqual({});
  });

  it("makes one card for a position that lines share, including by transposition", () => {
    expect(Object.keys(learn(["a"]).cards)).toHaveLength(4);
    // 1.e4, move 2 and d3 are shared. Only the position after 2.Bc4 Bc5 is new.
    expect(Object.keys(learn(["a", "c"]).cards)).toHaveLength(5);
  });

  it("makes one card per position once every line is learned, all on my turn", () => {
    const ids = courses.flatMap((o) => o.lines.map((l) => l.id));
    const cards = reviewCards(learn(ids, emptyProgress(), book), book);
    expect(cards).toHaveLength(book.size);
    for (const { position } of cards) expect(position.fen.split(" ")[1]).toBe(position.side[0]);
  });

  it("keeps the schedule of a shared card when another line is learned", () => {
    const p = learn(["a"]);
    const id = [...madeBook.keys()][0]!;
    p.cards[id] = gradeCard(p.cards[id]!, "good", now);
    expect(learn(["c"], p, madeBook, later).cards[id]).toEqual(p.cards[id]);
  });
});

describe("answers", () => {
  const second = [...madeBook.values()].find((position) => position.moves.length === 3 && position.lastMove)!;
  const cardFor = (ids: string[]) =>
    reviewCards(learn(ids), madeBook).find(({ position }) => position.id === second.id)!;

  it("accepts every move from the learned lines", () => {
    const card = cardFor(["a", "b"]);
    expect(judge(card, "Nf3").kind).toBe("correct");
    expect(judge(card, "Bc4").kind).toBe("correct");
    expect(judge(card, "d4").kind).toBe("wrong");
  });

  it("lets me retry a move from a line I have not learned", () => {
    expect(judge(cardFor(["a"]), "Bc4").kind).toBe("other-line");
  });

  it("lets me retry an equally good move", () => {
    const b = buildBook(courses);
    const cards = reviewCards(learn(["greek-gift-king-h6"], emptyProgress(), b), b);
    const card = cards.find(({ accepted }) => accepted[0]!.san === "Nxf7+")!;
    expect(judge(card, "Qd3").kind).toBe("also-good");
    expect(judge(card, "a3").kind).toBe("wrong");
  });

  it("grades the first attempt", () => {
    expect(gradeFor({ wrong: false, hinted: false })).toBe("good");
    expect(gradeFor({ wrong: false, hinted: true })).toBe("hard");
    expect(gradeFor({ wrong: true, hinted: false })).toBe("again");
    expect(gradeFor({ wrong: true, hinted: true })).toBe("again");
  });
});

describe("scheduling", () => {
  const due = (grade: "again" | "hard" | "good", card = newCard(now), at = now) => Date.parse(gradeCard(card, grade, at).dueAt);

  it("brings a missed card back before one I got right", () => {
    expect(due("again")).toBeLessThan(due("hard"));
    expect(due("hard")).toBeLessThan(due("good"));
    const known = gradeCard(newCard(now), "good", now);
    const at = new Date(known.dueAt);
    expect(due("again", known, at)).toBeLessThan(due("good", known, at));
  });

  it("offers a missed card again in the same session, but not one I got right", () => {
    const p = learn(["a"]);
    const [missed, right, ...rest] = Object.keys(p.cards) as [string, string, ...string[]];
    p.cards[missed] = gradeCard(p.cards[missed]!, "again", now);
    p.cards[right] = gradeCard(p.cards[right]!, "good", now);
    for (const id of rest) p.cards[id] = gradeCard(p.cards[id]!, "good", now);
    expect(dueCards(p, madeBook, now)).toEqual([]);
    expect(dueCards(p, madeBook, later).map((c) => c.position.id)).toEqual([missed]);
  });

  it("works on a card that has been saved as JSON, and if the clock went backwards", () => {
    const saved = JSON.parse(JSON.stringify(gradeCard(newCard(later), "again", later)));
    expect(Date.parse(gradeCard(saved, "good", now).dueAt)).toBeGreaterThan(later.getTime());
  });

  it("mixes cards that are due at the same moment", () => {
    const cards = dueCards(learn(["a"]), madeBook, now);
    expect(pickNext(cards, () => 0)).toBe(cards[0]);
    expect(pickNext(cards, () => 0.99)).toBe(cards.at(-1));
    expect(pickNext([])).toBeNull();
  });
});

it("accepts both the Italian and the Vienna once both are learned", () => {
  const card = reviewCards(learn(["italian-giuoco-pianissimo", "vienna-gambit"], emptyProgress(), book), book).find(
    ({ accepted }) => accepted.some((move) => move.san === "Nc3" && move.index === 2),
  )!;
  expect(judge(card, "Nf3").kind).toBe("correct");
  expect(judge(card, "Nc3").kind).toBe("correct");
  expect(new Set(card.accepted.map((move) => move.openingName))).toEqual(new Set(["Italian Game", "Vienna Game"]));
});

it("tells the two sides of one position apart", () => {
  expect(positionId("white", made.id)).not.toBe(positionId("black", made.id));
});
