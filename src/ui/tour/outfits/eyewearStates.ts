// Where Pogo's glasses and goggles sit in each mood. The rule: a feeling must
// always be readable, so glasses are only ever ON over open eyes (the lenses are
// see-through), slide DOWN to peek over when he is startled, and go UP on the
// hat for every miss mood and for eyes that are drawn as lines, stars or spirals.
import type { PogoMood } from "../pogoPoses";

export type EyewearSpot = "on" | "down" | "up" | "askew";

const SHADES: Partial<Record<PogoMood, EyewearSpot>> = {
  idle: "on", think: "on", wave: "on", talk: "on", zoom: "on", proud: "on", beckon: "on", sneak: "on", hero: "on",
  wow: "down", oops: "down",
  dizzy: "askew", splat: "askew",
};
const GOGGLES: Partial<Record<PogoMood, EyewearSpot>> = { zoom: "on", dig: "on", dizzy: "askew", splat: "askew" };

export const shadesSpot = (mood: PogoMood): EyewearSpot => SHADES[mood] ?? "up";
export const gogglesSpot = (mood: PogoMood): EyewearSpot => GOGGLES[mood] ?? "up";
