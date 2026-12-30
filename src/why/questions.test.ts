import { describe, expect, it } from "vitest";
import { book, openings, questions } from "../data";
import { emptyProgress, parseProgress, recordLine } from "../progress/progress";
import { reviewCards } from "../review/queue";
import { answer, buildQuestions, nextDue, openQuestions, pickRound, ROUND_SIZE, shuffle } from "./questions";

const now = new Date("2030-01-01T12:00:00Z");
const later = (minutes: number) => new Date(now.getTime() + minutes * 60_000);
const line = (id: string) => openings.flatMap((o) => o.lines).find((l) => l.id === id)!;
const finished = (id: string, known = line(id).moves.length) => recordLine(emptyProgress(), id, { known }, now);
const first = () => 0;

describe("the questions", () => {
  it.each(questions)("$side $label has two different wrong answers", ({ reason, notWhy }) => {
    const answers = [reason, ...notWhy].map((text) => text.trim().toLowerCase());
    expect(new Set(answers).size).toBe(3);
    expect(answers).not.toContain("");
  });

  it("has wrong answers in one place only for a move that several lines share", () => {
    const written = openings.flatMap((o) => o.lines).flatMap((l) => l.moves).filter((move) => move.notWhy);
    expect(questions).toHaveLength(written.length);
  });

  it("does not give the answer away by its length", () => {
    const longest = questions.filter(({ reason, notWhy }) => notWhy.every((text) => text.length < reason.length));
    expect(longest.length).toBeLessThanOrEqual(questions.length / 2);
  });

  it("skips a move without wrong answers", () => {
    const moves = [{ san: "e4", note: "A" }, { san: "e5", note: "B", notWhy: ["C", "D"] as [string, string] }];
    const opening = { id: "o", name: "O", side: "white" as const, summary: "S", lines: [{ id: "l", name: "L", moves, planAfter: "P" }] };
    expect(buildQuestions([opening]).map((q) => q.label)).toEqual(["1... e5"]);
  });
});

describe("a round", () => {
  it("asks nothing until a part is finished, then only about that part", () => {
    expect(pickRound(emptyProgress(), questions, now)).toEqual([]);
    const open = openQuestions(finished("italian-giuoco-pianissimo", 8), questions);
    expect(open.map((q) => q.label)).toEqual(["3. Bc4", "4. c3"]);
  });

  it("asks about a shared move once any line with it is finished", () => {
    const open = openQuestions(finished("italian-hungarian"), questions);
    expect(open.map((q) => q.label)).toContain("3. Bc4");
  });

  it("starts with what is due, then what is new", () => {
    let p = finished("caro-kann-classical");
    p = recordLine(p, "caro-kann-advance", { known: 24 }, now);
    const [a, b] = openQuestions(p, questions);
    p = answer(p, b!, false, now);
    p = answer(p, a!, true, now);
    const round = pickRound(p, questions, later(5), first);
    expect(round).toHaveLength(ROUND_SIZE);
    expect(round[0]).toBe(b);
    expect(round).not.toContain(a);
  });

  it("brings a wrong answer back sooner than a right one", () => {
    const p = finished("caro-kann-classical");
    const [q] = openQuestions(p, questions);
    const wrong = nextDue(answer(p, q!, false, now), questions)!;
    const right = nextDue(answer(p, q!, true, now), questions)!;
    expect(wrong.getTime()).toBeGreaterThan(now.getTime());
    expect(wrong.getTime()).toBeLessThan(right.getTime());
  });

  it("keeps every answer when shuffling", () => {
    expect(shuffle([1, 2, 3], first).sort()).toEqual([1, 2, 3]);
  });
});

it("is saved with the rest of the progress and leaves Review alone", () => {
  const p = finished("caro-kann-classical");
  const [q] = openQuestions(p, questions);
  const after = answer(p, q!, true, now);
  expect(parseProgress(JSON.stringify(after))).toEqual(after);
  expect(reviewCards(after, book)).toEqual(reviewCards(p, book));
});
