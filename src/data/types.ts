export type Move = {
  san: string;
  /** One plain sentence on what the move is for. */
  note: string;
  /**
   * Two wrong answers for "Ask me why", where the note is the right one. They must be false in this position,
   * not just less important. Leave them out and the move is not asked about.
   */
  notWhy?: [string, string];
  /** Other moves that are about as good, or better. They do not count as mistakes, but the learner is asked for this one. */
  alsoGood?: string[];
};

export type Line = {
  /** Saved progress is stored under this id, so never change it once used. */
  id: string;
  name: string;
  /** Where the line begins, if not at the start of a game. It must be White's move. */
  start?: {
    fen: string;
    /** What to notice in the position before the first move. */
    note: string;
  };
  /** Both sides' moves, in order, starting with White's first move. */
  moves: Move[];
  /** What to aim for once the line ends. */
  planAfter: string;
};

/** An opening, or a tactic, which is taught in the same way. */
export type Opening = {
  id: string;
  name: string;
  side: "white" | "black";
  /** The overall plan, in 2 to 3 sentences. */
  summary: string;
  /** The first line is the main line. Learning it unlocks the others. */
  lines: Line[];
};
