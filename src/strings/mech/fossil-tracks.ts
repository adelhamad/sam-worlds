// Every word of the fossil-tracks puzzle.
const FEET = { three: "three-toed", round: "round-footed" } as const;

export const FOSSILTRACKS = {
  foot: FEET,
  prompt: {
    one: "Where does the next footprint land?",
    more: (n: number) => `Tap the next ${n} footprints in order!`,
    gapOne: "Find the missing print, then the next one!",
    gapMore: (n: number) => `Find the missing print, then the next ${n}!`,
    follow: (foot: keyof typeof FEET, n: number) => `Follow the ${FEET[foot]} dinosaur! Tap its next ${n} prints.`,
  },
  hint: (steps: string[]) => `The steps repeat: ${steps.join(", ")}. Then again!`,
  /** Names of a step, by how far it goes: right/left and up/down. */
  side: { right: "right", left: "left", up: "up", down: "down" },
  /** Non-breaking hyphen: the name never splits over two lines. */
  corner: (vertical: string, sideways: string) => `${vertical}\u2011${sideways}`,
  jump: (way: string) => `big ${way}`,
  again: "Watch",
  againLabel: "Watch the trail again",
  board: "Muddy ground with footprints",
  square: (row: number, column: number) => `Row ${row}, column ${column}`,
  printOn: (foot: keyof typeof FEET) => `${FEET[foot]} footprint`,
  mine: (nth: number) => `your print ${nth}, tap to take it back`,
  toPlace: (left: number) => `Prints left to place: ${left}`,
  pattern: "The steps",
  tryIt: "Tap the next square!",
};
