// Every word of the fossil-map puzzle.
export const FOSSILMAP = {
  prompt: {
    coordinate: (square: string) => `Dig at ${square}!`,
    /** Non-breaking spaces keep each number with its direction. */
    walk: (from: string, legs: string[]) => `From the ${from}: ${legs.map((leg) => leg.replace(" ", "\u00a0")).join(", ")}.`,
  },
  hint: {
    coordinate: "Go across to the letter. Then go up to the number.",
    steps: "Step\u00a01 is the square next to the tent.",
    compass: "North is up, south is down. East is right, west is left.",
    landmark: (from: string) => `Start at the ${from}. Step\u00a01 is the next square.`,
  },
  arrows: { n: "up", e: "right", s: "down", w: "left" },
  compass: { n: "north", e: "east", s: "south", w: "west" },
  /** Letters on the compass rose. */
  rose: { n: "N", e: "E", s: "S", w: "W" },
  roseLabel: "Compass: north is up, east is right",
  mapLabel: "Dig map",
  directions: "Directions",
  square: (letter: string, row: number, landmark?: string) => [`Column ${letter}`, `row ${row}`, landmark].filter(Boolean).join(", "),
  start: (from: string) => `Start at the ${from}`,
  tryIt: "Tap any square!",
};
