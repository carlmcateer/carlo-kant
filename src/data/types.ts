export type Move = {
  san: string;
  /** One plain sentence on what the move is for. */
  note: string;
  /**
   * Two wrong answers for "Ask me why", where the note is the right one. They must be false in this position,
   * not just less important. Leave them out and the move is not asked about.
   */
  notWhy?: [string, string];
};

export type Line = {
  /** Saved progress is stored under this id, so never change it once used. */
  id: string;
  name: string;
  /** Both sides' moves, in order, starting with White's first move. */
  moves: Move[];
  /** What to aim for once the line ends. */
  planAfter: string;
};

export type Opening = {
  id: string;
  name: string;
  side: "white" | "black";
  /** The overall plan, in 2 to 3 sentences. */
  summary: string;
  /** The first line is the main line. Learning it unlocks the others. */
  lines: Line[];
};
