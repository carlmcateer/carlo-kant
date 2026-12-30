import type { Line, Opening } from "./types";
import { buildBook } from "../chess/positions";
import { buildQuestions } from "../why/questions";
import { italian } from "./openings/italian";
import { vienna } from "./openings/vienna";
import { caroKann } from "./openings/caro-kann";
import { kingsIndian } from "./openings/kings-indian";

export const openings: Opening[] = [italian, vienna, caroKann, kingsIndian];

export const book = buildBook(openings);

export const questions = buildQuestions(openings);

export function findLine(lineId: string): { opening: Opening; line: Line } | undefined {
  for (const opening of openings) {
    const line = opening.lines.find((l) => l.id === lineId);
    if (line) return { opening, line };
  }
}
