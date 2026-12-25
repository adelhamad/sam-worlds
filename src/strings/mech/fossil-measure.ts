// Every word of the fossil-measure puzzle.
const NAMES = { bone: "bone", claw: "claw", tooth: "tooth", foot: "footprint", feather: "feather" };

export const FOSSILMEASURE = {
  ask: {
    find: (kind: keyof typeof NAMES) => `How long is the ${NAMES[kind]}?`,
    compare: "How much longer is the red bone?",
    pieces: "How long was the whole bone?",
    dino: (name: string) => `How many metres long is ${name}?`,
  },
  hint: {
    one: "Put zero at the start. Read the number at the end.",
    stuck: "It does not start at zero. Count the jumps.",
    compare: "Measure both bones. Then take the small number away.",
    pieces: "Measure each piece. Then add the numbers.",
    dino: "Go to the last big number. Then count the small lines.",
    dinoEnd: "The tail is at zero. Read the number at the nose.",
    dinoFrom: "It does not start at zero. Count the metres.",
  },
  stuck: "The ruler is stuck!",
  scale: "1 small line = 1 metre",
  left: "Move the ruler left",
  right: "Move the ruler right",
  mat: "The dig mat with a ruler",
  yourNumber: "Your number",
  erase: "Erase",
  equals: {
    one: (len: number) => `0 to ${len} = ${len} cm`,
    minus: (big: number, small: number, unit: string) => `${big} − ${small} = ${big - small} ${unit}`,
    plus: (lens: number[]) => `${lens.join(" + ")} = ${lens.reduce((sum, len) => sum + len, 0)} cm`,
    metres: (len: number) => `${len} metres`,
  },
};
