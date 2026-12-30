/** Splits a line's own moves into parts of 3 to 4, as evenly as possible, larger parts first. */
export function splitChunks(moveCount: number): number[] {
  const parts = Math.ceil(moveCount / 4);
  return Array.from({ length: parts }, (_, i) => Math.floor((moveCount + parts - 1 - i) / parts));
}
