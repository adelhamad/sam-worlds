// Every word of the spy-sneak puzzle.
import type { SneakMap } from "../../engine/mech/spy-sneak/grid";

type Thing = "start" | "door" | "key" | "exhibit" | "lamp" | "light" | "dark";

const THINGS: Record<Thing, string> = {
  start: "Pogo starts here", door: "the door", key: "the key", exhibit: "an exhibit", lamp: "a sleepy lamp robot", light: "in the light", dark: "dark",
};

export const SPYSNEAK = {
  go: "GO",
  undo: "One step back",
  beat: "See the beat",
  draw: "Draw from Pogo to the door",
  ready: "Ready? Press GO!",
  drawBeat: "Same number = light!",
  tryIt: "Try it!",
  eep: "Eep!",
  locked: "Locked!",
  board: (map: Pick<SneakMap, "w" | "h">) => `Museum floor, ${map.w} by ${map.h} squares`,
  square: (map: Pick<SneakMap, "w">, cell: number, thing: Thing, beat: number, step: number) => {
    const words = [`Row ${Math.floor(cell / map.w) + 1}, square ${(cell % map.w) + 1}: ${THINGS[thing]}`];
    if (beat > 0) words.push(`light ${beat}`);
    if (step > 0) words.push(`step ${step}`);
    return words.join(", ");
  },
  pips: (left: number, all: number) => `${left} of ${all} steps left`,
};
