// The room of the film "shadows": a mug or a can floats in it, three lamps
// throw its shadows on the back wall, the left wall and the floor. Everything
// here is a spot in the 3D room (mm); the drawing asks the camera where it is.
import type { Solid } from "../../../../../engine/print/types";
import type { Aim } from "./orbit";

export type Lamp = "front" | "side" | "top";
type P3 = [number, number, number];
type P2 = [number, number];

export const ROOM = 25;
export const HIGH = 46;
/** The thing floats: its foot is this high, so that light passes below it. */
export const LIFT = 13;
export const MIDDLE = LIFT + 10;

export const MUG_R = 8.5;
const MUG_H = 20;
const HANDLE = { x: MUG_R - 0.6, z: 10, out: 7, inn: 3.9, thick: 3.6 };
const arc = (r: number, x: number, z: number): P2[] => Array.from({ length: 19 }, (_, i) => {
  const a = -Math.PI / 2 + (i / 18) * Math.PI;
  return [x + Math.cos(a) * r, z + Math.sin(a) * r * 1.02];
});
/** The handle as one closed line [x, z], counter-clockwise. */
const RING: P2[] = [...arc(HANDLE.out, HANDLE.x, HANDLE.z), ...arc(HANDLE.inn, HANDLE.x, HANDLE.z).reverse()];

export const MUG: Solid[] = [
  { kind: "spin", profile: [[MUG_R - 1, 0], [MUG_R, 1], [MUG_R, MUG_H - 0.6], [MUG_R - 0.6, MUG_H], [MUG_R - 1.6, MUG_H], [MUG_R - 1.8, MUG_H - 0.6], [MUG_R - 1.8, 2], [0, 2]] },
  { kind: "slab", outline: RING, thick: HANDLE.thick },
];
/** The same mug, larger, for the beat in which it is alone. */
export const BIG = 1.55;
export const BIG_MUG: Solid[] = MUG.map((solid): Solid => {
  const grow = (points: P2[]) => points.map(([a, b]): P2 => [a * BIG, b * BIG]);
  if (solid.kind === "spin") return { ...solid, profile: grow(solid.profile) };
  return solid.kind === "slab" ? { ...solid, outline: grow(solid.outline), thick: solid.thick * BIG } : solid;
});
export const CAN_R = 10;
export const CAN: Solid[] = [{
  kind: "spin",
  profile: [[CAN_R - 0.8, 0], [CAN_R, 0.8], [CAN_R - 0.7, 1.6], [CAN_R - 0.7, 18.4], [CAN_R, 19.2], [CAN_R - 0.8, 20], [CAN_R - 1.6, 20], [CAN_R - 1.8, 19], [0, 19]],
}];

const closed = (points: Array<{ x: number; y: number }>) => `M${points.map(({ x, y }) => x.toFixed(2) + " " + y.toFixed(2)).join("L")}Z`;
const loop = (points: P3[], aim: Aim) => closed(points.map((p) => aim(p)));
const circle = (r: number, put: (a: number, b: number) => P3): P3[] => Array.from({ length: 40 }, (_, i) => put(Math.cos((i / 20) * Math.PI) * r, Math.sin((i / 20) * Math.PI) * r));
const box = (a0: number, a1: number, b0: number, b1: number, put: (a: number, b: number) => P3): P3[] => [put(a0, b0), put(a1, b0), put(a1, b1), put(a0, b1)];

/** A flat picture on one of the walls: two numbers → a spot in the room. */
const ON: Record<Lamp, (a: number, b: number) => P3> = {
  front: (x, z) => [x, ROOM, z],
  side: (y, z) => [-ROOM, y, z],
  top: (x, y) => [x, y, 0],
};
/** Where the lamps hang. */
export const LAMP_AT: Record<Lamp, P3> = { front: [2, -39, MIDDLE - 4], side: [31, -5, MIDDLE - 3], top: [0, 0, 53] };
/** Corner of each wall where its name goes. */
export const NAME_AT: Record<Lamp, P3> = { front: [9, ROOM, HIGH - 4], side: [-ROOM, -4, HIGH - 5], top: [7, -ROOM + 4, 0] };

export function wallPaths(aim: Aim): Record<Lamp, string> {
  return {
    front: loop(box(-ROOM, ROOM, 0, HIGH, ON.front), aim),
    side: loop(box(-ROOM, ROOM, 0, HIGH, ON.side), aim),
    top: loop(box(-ROOM, ROOM, -ROOM, ROOM, ON.top), aim),
  };
}

/** The lit patch, the light on its way, and the dark shape in the middle of it. */
export function lightPaths(lamp: Lamp, thing: "mug" | "can", aim: Aim): { lit: string; beam: string; shade: string[] } {
  const on = ON[lamp];
  const lift = lamp === "top" ? 0 : MIDDLE;
  const r = lamp === "top" ? 19 : 18;
  const patch = circle(r, (a, b) => on(a, b + lift));
  const from = LAMP_AT[lamp];
  // The outline of the light: the two edges of the patch that stand furthest apart, seen from the lamp.
  const eye = aim(from);
  const spots = patch.map((p) => aim(p));
  const middle = aim(on(0, lift));
  const [ux, uy] = [middle.x - eye.x, middle.y - eye.y];
  const off = spots.map((s) => (s.x - eye.x) * -uy + (s.y - eye.y) * ux);
  const [a, b] = [spots[off.indexOf(Math.max(...off))], spots[off.indexOf(Math.min(...off))]];
  const beam = `M${eye.x} ${eye.y}L${a.x} ${a.y}L${b.x} ${b.y}Z`;
  return { lit: loop(patch, aim), beam, shade: shades(lamp, thing).map((p) => loop(p, aim)) };
}

function shades(lamp: Lamp, thing: "mug" | "can"): P3[][] {
  const on = ON[lamp];
  const r = thing === "mug" ? MUG_R : CAN_R;
  if (lamp === "top") return thing === "can" ? [circle(r, on)] : [circle(r, on), box(r - 1, HANDLE.x + HANDLE.out, -HANDLE.thick / 2, HANDLE.thick / 2, on)];
  const body = box(-r, r, LIFT, LIFT + 20, on);
  return lamp === "side" || thing === "can" ? [body] : [body, RING.map(([x, z]) => on(x, z + LIFT))];
}

/** The mug's own shadow on a sheet held behind it, for any place of the camera. */
export function mugShadow(turn: number, lift: number): string[] {
  const [ct, st, cl, sl] = [Math.cos(turn), Math.sin(turn), Math.cos(lift), Math.sin(lift)];
  const flat = ([x, y, z]: P3): P2 => [x * ct + y * st, -(-x * st * sl + y * ct * sl + (z - MUG_H / 2) * cl)];
  const rims = [0, MUG_H].flatMap((z) => circle(MUG_R, (x, y) => [x, y, z]).map(flat));
  const ends = [-1, 1].map((side) => RING.map(([x, z]): P2 => flat([x, (side * HANDLE.thick) / 2, z])));
  // Between its two flat sides the handle is a row of little patches.
  const skin = RING.map((_, i): P2[] => { const k = (i + 1) % RING.length; return [ends[0][i], ends[0][k], ends[1][k], ends[1][i]]; });
  return [hull(rims), ...ends, ...skin].map((points) => closed(points.map(([x, y]) => ({ x, y }))));
}

function hull(points: P2[]): P2[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: P2[]) => {
    const out: P2[] = [];
    for (const p of list) {
      while (out.length > 1) {
        const [a, b] = [out[out.length - 2], out[out.length - 1]];
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
        out.pop();
      }
      out.push(p);
    }
    return out.slice(0, -1);
  };
  return [...half(sorted), ...half([...sorted].reverse())];
}
