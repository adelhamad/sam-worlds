// The things that can lie on the detective's desk: drawn icons a child can tell
// apart and name at a glance (no two with the same outline and colour).
import type { IconName } from "../../../content/iconNames";

export const RECALL_THINGS = [
  "key", "umbrella", "apple", "clock", "book", "bell", "shoe", "cup", "teddy", "ball", "hourglass", "magnet",
  "trophy", "spyhat", "mask", "banana", "dice", "crown", "drum", "flask", "pencil", "robot", "fish", "car",
  "telescope", "lens", "gem", "shell", "cactus", "cake", "backpack", "flower",
] as const satisfies readonly IconName[];

export type RecallThing = (typeof RECALL_THINGS)[number];

const KNOWN = new Set<string>(RECALL_THINGS);
export const isRecallThing = (name: unknown): name is RecallThing => typeof name === "string" && KNOWN.has(name);
