/** What Carlo says between moves. The notes on the moves themselves live with the openings. */

const praise = ["Well played.", "Nicely done.", "That's the way.", "You've got it."];
const steady = ["You got there.", "You worked it out.", "Good, you kept at it."];

/** Varies from part to part, but stays the same while you look at it. */
export const wellDone = (clean: boolean, n: number): string => {
  const lines = clean ? praise : steady;
  return lines[n % lines.length]!;
};

export function greeting(state: { started: boolean; due: number; next: string | null }): { title: string; text: string } {
  if (!state.started) {
    return {
      title: "Hello, I'm Carlo Kant.",
      text: "I'll show you an opening move by move, and then you play it. Shall we begin?",
    };
  }
  if (state.due > 0) {
    const positions = state.due === 1 ? "one position" : `${state.due} positions`;
    return { title: "Welcome back.", text: `I have ${positions} for you to review.` };
  }
  if (state.next) return { title: "Welcome back.", text: `Shall we carry on with the ${state.next}?` };
  return { title: "Bravo.", text: "You have learned every line I know. I'll call you when it's time to review." };
}
