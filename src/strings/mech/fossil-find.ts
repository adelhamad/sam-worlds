// Every word of the fossil-find puzzle.
export const FOSSILFIND = {
  prompt: "Where are the bones? Use the numbers!",
  row: (n: number) => `Row ${n}`,
  column: (n: number) => `Column ${n}`,
  /** Said about the first helpful line (≤ 14 words). */
  hint: {
    none: (line: string) => `Look: ${line} says 0. No bones there!`,
    all: (line: string, count: number) => `Look: ${line} says ${count}. All ${count} squares are bones!`,
    done: (line: string, count: number) => `Look: ${line} already has its ${count}. The rest is empty!`,
    only: (line: string, count: number) => `Look: ${line} says ${count}. Only ${count} squares are left to dig!`,
    rest: (line: string, missing: number) => `Look: ${line} needs ${missing} more. Only ${missing} left to dig!`,
  },
  /** Under the grid, on taller screens: [picture] what a tap does. */
  tapOnce: "Tap: bone",
  tapTwice: "Tap again: empty",
  board: "Sand grid",
  clue: (line: string, count: number) => `${line}: ${count} ${count === 1 ? "bone" : "bones"}`,
  clueDone: "all marked",
  clueOver: "too many marked",
  square: (row: number, column: number, state: string) => `Row ${row}, column ${column}: ${state}`,
  state: { sand: "sand", bone: "bone", empty: "empty", givenBone: "bone, already dug", givenEmpty: "empty, already dug" },
  demo: {
    row: "3 means all three!",
    column: "3 again. Dig down!",
    rest: "1 is done. The rest is empty.",
    solved: "You found the whole bone!",
    tryIt: "Try it! Tap the sand.",
  },
};
