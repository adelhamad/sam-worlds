// Where does a spot in the 3D room land on the screen? Drawn overlays (labels,
// arrows, hairs, things to tap) use this to sit on the models. It repeats the
// camera of three/rig.ts for a RESTING look, so it is right for films, which
// use `orbit: false` and only the named looks.
import { plateWidth, type Look, type ViewOptions } from "../../three/api";

const RAD = Math.PI / 180;
const VIEW = 27 * RAD;
/** turn, lift (degrees), distance — as in rig.ts. */
const POSES: Record<Look, [number, number, number]> = {
  hero: [30, 25, 1], front: [0, 6, 1], side: [90, 6, 1], top: [0, 89.6, 1], close: [24, 20, 0.52],
};
const PRINTER_POSES: Record<Look, [number, number, number]> = {
  hero: [27, 17, 1.08], front: [0, 6, 1.12], side: [90, 6, 1.12], top: [0, 89.6, 1], close: [16, 9, 0.5],
};

export interface Spot {
  x: number;
  y: number;
  /** Pixels per mm there. */
  k: number;
}
export type Projector = (point: readonly [number, number, number], look?: Look) => Spot;

function target({ frame, focus, set }: ViewOptions, look: Look): [number, number, number] {
  if (set !== "printer") return [0, 0, look === "top" ? 0 : focus ?? frame * 0.5];
  return look === "close" ? [0, 0, frame * 0.82] : [frame * 0.09, 0, focus ?? frame * 0.74];
}

/** With set "printer", points are in the ROOM: the tip is at z = 0.94 frame and the plate at that minus the nozzle's height. */
export function projector(options: ViewOptions, w: number, h: number): Projector {
  const tall = VIEW / 2;
  const aspect = Math.max(0.01, w / Math.max(1, h));
  const half = Math.min(tall, Math.atan(Math.tan(tall) * aspect));
  return (point, look = options.look ?? "hero") => {
    const [turnDeg, liftDeg, near] = (options.set === "printer" ? PRINTER_POSES : POSES)[look];
    const [turn, lift] = [turnDeg * RAD, liftDeg * RAD];
    const far = (options.frame / Math.sin(half)) * near;
    const [ct, st, cl, sl] = [Math.cos(turn), Math.sin(turn), Math.cos(lift), Math.sin(lift)];
    const aim = target(options, look);
    const [dx, dy, dz] = [point[0] - aim[0], point[1] - aim[1], point[2] - aim[2]];
    const right = dx * ct + dy * st;
    const up = dx * -st * sl + dy * ct * sl + dz * cl;
    const depth = far - (dx * st * cl - dy * ct * cl + dz * sl);
    const k = h / 2 / (depth * Math.tan(tall));
    return { x: w / 2 + right * k, y: h / 2 - up * k, k };
  };
}

/** Middle of the printer's little screen, in the room. */
export function screenSpot({ frame }: ViewOptions): [number, number, number] {
  const half = plateWidth({ frame, set: "printer" }) / 2 + frame * 0.11;
  return [-half * 0.5, -half - frame * 0.075, frame * 1.47];
}
