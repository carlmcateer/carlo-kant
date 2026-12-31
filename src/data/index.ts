import type { Line, Opening } from "./types";
import { buildBook } from "../chess/positions";
import { buildQuestions } from "../why/questions";
import { italian } from "./openings/italian";
import { vienna } from "./openings/vienna";
import { caroKann } from "./openings/caro-kann";
import { kingsIndian } from "./openings/kings-indian";
import { greekGift } from "./tactics/greek-gift";

export const openings: Opening[] = [italian, vienna, caroKann, kingsIndian];

export const tactics: Opening[] = [greekGift];

/** Everything there is to learn, in the order Home offers it. */
export const courses: Opening[] = [...openings, ...tactics];

export const book = buildBook(courses);

export const questions = buildQuestions(courses);

export function findLine(lineId: string): { opening: Opening; line: Line } | undefined {
  for (const opening of courses) {
    const line = opening.lines.find((l) => l.id === lineId);
    if (line) return { opening, line };
  }
}
