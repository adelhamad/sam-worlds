// Every word of the spy-laser puzzle.
export const SPYLASER = {
  /** By level. */
  levels: [
    { prompt: "Turn the mirror. Light the gem!", hint: "Light turns at a mirror. Follow it with your finger." },
    { prompt: "Guide the laser to the gem!", hint: "One mirror is not needed. Follow the light step by step." },
    { prompt: "Light both gems with one laser!", hint: "Bolted mirrors stay. Turn the others to guide the light." },
    { prompt: "The cube splits light. Light both gems!", hint: "The light goes two ways. Guide each one to a gem." },
  ],
  fire: "Fire!",
  zap: "Zap!",
  board: "The laser lab",
  mirror: (nth: number, slant: "/" | "\\") => `Turn mirror ${nth}. It leans ${slant === "/" ? "right" : "left"}.`,
  lit: (got: number, all: number) => `${got} of ${all} gems lit`,
  tryIt: "Tap the mirror!",
};
