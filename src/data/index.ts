import type { Opening } from "./types";
import { italian } from "./openings/italian";
import { caroKann } from "./openings/caro-kann";
import { kingsIndian } from "./openings/kings-indian";

export const openings: Opening[] = [italian, caroKann, kingsIndian];
