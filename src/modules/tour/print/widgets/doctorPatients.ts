// The six little models on the plate, as printed layers seen from the side.
// A layer is a list of stretches [from, to]; the healthy print and every fault
// are drawn from the same layers (doctorFaults.ts bends them).
import type { DoctorPayload } from "../../../../engine/print/types";

export type PatientId = DoctorPayload["patient"];
export type Stretch = [number, number];

/** Height of one drawn layer; y counts up from the plate, x runs 0..160. */
export const LAYER = 5;
export const MID = 80;

export interface Patient {
  rows: Stretch[][];
  /** Middle of the face: x, height above the plate, size. */
  face: [number, number, number];
  /** Open air between two walls: from x, to x, lowest and highest layer. */
  gap: [number, number, number, number];
  /** Parts printed over thin air: from x, to x, first and last layer; `hinge` = the side that is held. */
  arms: Array<{ from: number; to: number; low: number; high: number; hinge: "both" | "left" | "right" }>;
  /** Tops that cave in when nothing is inside: from x, to x, top layer (what stood higher in the middle fell in). */
  roofs: Array<[number, number, number]>;
}

const layers = (count: number, row: (i: number) => Stretch[]): Stretch[][] => Array.from({ length: count }, (_, i) => row(i));

/** Two towers with a bridge at the top. */
function towerRow(i: number): Stretch[] {
  if (i < 9) return [[22, 138]];
  if (i < 20) return [[28, 62], [98, 132]];
  return i < 24 ? [[28, 132]] : [[22, 66], [94, 138]];
}

function archRow(i: number): Stretch[] {
  if (i < 11) return [[18, 52], [108, 142]];
  if (i < 14) return [[18, 52 + (i - 10) * 4], [108 - (i - 10) * 4, 142]];
  return i < 24 ? [[18, 142]] : [[26, 134]];
}

/** An open box: a low front between two tall sides, and a handle. */
function boxRow(i: number): Stretch[] {
  if (i < 14) return [[16, 124]];
  return i < 17 || i > 20 ? [[16, 38], [102, 124]] : [[16, 38], [102, 152]];
}

function rookRow(i: number): Stretch[] {
  if (i < 4) return [[32, 128]];
  if (i < 7) return [[40 + (i - 4) * 4, 120 - (i - 4) * 4]];
  if (i < 17) return [[52, 108]];
  return i < 22 ? [[26, 134]] : [[26, 50], [68, 92], [110, 134]];
}

function boatRow(i: number): Stretch[] {
  if (i < 11) return [[30 - i * 1.4, 118 + i * 3.2]];
  if (i < 20) return i < 17 ? [[34, 76], [106, 122]] : [[34, 76]];
  return i < 23 ? [[24, 104]] : [[30, 98]];
}

const STAR_MID = 68;
/** The outline of a star with its two feet cut flat, sliced at one height. */
function starRow(i: number): Stretch[] {
  const y = (i + 0.5) * LAYER + 6;
  const points = Array.from({ length: 10 }, (_, k): [number, number] => {
    const r = k % 2 ? 33 : 74;
    const turn = Math.PI / 2 + (k * Math.PI) / 5;
    return [MID + r * Math.cos(turn), STAR_MID + r * Math.sin(turn)];
  });
  const cuts: number[] = [];
  points.forEach(([x1, y1], k) => {
    const [x2, y2] = points[(k + 1) % 10];
    if ((y1 <= y) !== (y2 <= y)) cuts.push(x1 + ((x2 - x1) * (y - y1)) / (y2 - y1));
  });
  cuts.sort((a, b) => a - b);
  return cuts.reduce<Stretch[]>((out, x, k) => (k % 2 ? [...out.slice(0, -1), [out[out.length - 1][0], x]] : [...out, [x, x]]), []);
}

export const PATIENTS: Record<PatientId, Patient> = {
  tower: {
    rows: layers(27, towerRow), face: [80, 22, 1], gap: [62, 98, 10, 19],
    arms: [{ from: 62, to: 98, low: 20, high: 23, hinge: "both" }], roofs: [[23, 65, 26], [95, 137, 26]],
  },
  arch: {
    rows: layers(26, archRow), face: [80, 100, 1], gap: [52, 108, 1, 10],
    arms: [{ from: 62, to: 98, low: 14, high: 21, hinge: "both" }], roofs: [[26, 134, 25]],
  },
  box: {
    rows: layers(24, boxRow), face: [70, 36, 1.1], gap: [38, 102, 15, 23],
    arms: [{ from: 124, to: 152, low: 17, high: 20, hinge: "left" }], roofs: [[38, 102, 13]],
  },
  rook: {
    rows: layers(27, rookRow), face: [80, 58, 1], gap: [50, 110, 23, 26],
    arms: [{ from: 26, to: 52, low: 17, high: 21, hinge: "right" }, { from: 108, to: 134, low: 17, high: 21, hinge: "left" }], roofs: [[26, 134, 21]],
  },
  boat: {
    rows: layers(24, boatRow), face: [66, 30, 1], gap: [76, 106, 11, 16],
    arms: [{ from: 76, to: 104, low: 20, high: 23, hinge: "left" }], roofs: [[30, 98, 23]],
  },
  star: {
    rows: layers(27, starRow), face: [80, 64, 1], gap: [50, 110, 0, 6],
    arms: [{ from: 8, to: 48, low: 15, high: 17, hinge: "right" }, { from: 112, to: 152, low: 15, high: 17, hinge: "left" }], roofs: [[38, 122, 18]],
  },
};

/** viewBox of the scene: patient on the left, magnifier on the right. */
export const DOCTOR_VIEW = "-14 -146 306 162";
