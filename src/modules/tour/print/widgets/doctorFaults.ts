// What each fault does to the layers of a print, true to a real one: corners
// curl up, walls ripple, arms sag, the roof caves in. Pure geometry; the loose
// bits (hairs, noodles, holes) are drawn in DoctorArt.
import type { FaultId } from "../../../../engine/print/types";
import { LAYER, MID, PATIENTS, type Patient, type PatientId, type Stretch } from "./doctorPatients";

export type Look = FaultId | "healthy";
type Point = [number, number];

const bump = (t: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, t)));

/** The two layers above which a cold print comes apart. */
export const cracksOf = (patient: Patient): [number, number] =>
  [Math.round(patient.rows.length * 0.34), Math.round(patient.rows.length * 0.68)];

function sag(patient: Patient, x: number, i: number): number {
  for (const { from, to, low, high, hinge } of patient.arms) {
    if (x < from || x > to || i < low || i > high) continue;
    const t = (x - from) / (to - from);
    const lower = 1 - (i - low) / (high - low + 3);
    if (hinge === "both") return 26 * bump(t) * lower;
    return 34 * (hinge === "left" ? t : 1 - t) ** 1.7 * lower;
  }
  return 0;
}

function cave(patient: Patient, x: number, i: number): number {
  for (const [from, to, top] of patient.roofs) {
    if (x >= from && x <= to && i <= top && i >= top - 7) return 25 * bump((x - from) / (to - from)) ** 1.4 * (1 - (top - i) / 8);
  }
  return 0;
}

/** Where the point (x, y up) of layer `i` ends up. */
export function bend(look: Look, patient: Patient, x: number, y: number, i: number): Point {
  switch (look) {
    case "splits": {
      const [first, second] = cracksOf(patient);
      const lift = (i >= first ? 8 + (x - MID) * 0.05 : 0) + (i >= second ? 8 - (x - MID) * 0.12 : 0);
      return [x + (i >= second ? 4 : 0) - (i >= first ? 2 : 0), y + lift];
    }
    case "curl": {
      const out = Math.min(1, Math.abs(x - MID) / 64);
      return [x, y + 21 * out ** 2.6 * Math.max(0.12, 1 - i / 15)];
    }
    case "squashed": return [x, i < 3 ? 0.6 + y * 0.36 : y - 9];
    case "ripples": return [x + Math.sin(i * 0.95) * 4.2, y];
    case "droop": return [x, y - sag(patient, x, i)];
    case "sunken": return [x, y - cave(patient, x, i)];
    default: return [x, y];
  }
}

/** A scraped first layer spreads out past the walls. */
function spread(look: Look, [from, to]: Stretch, i: number): Stretch {
  const out = look === "squashed" ? [17, 11, 5][i] ?? 0 : 0;
  return [from - out, to + out];
}

const STEP = 7;

/** One stretch of one layer as an SVG path; the plate is at y = 0 and up is negative. */
function strand(look: Look, patient: Patient, stretch: Stretch, i: number): string {
  const [from, to] = spread(look, stretch, i);
  const inset = LAYER / 2;
  const span = Math.max(0.1, to - from - inset * 2);
  const straight = look === "healthy" || look === "strings" || look === "splits" || look === "ripples" || look === "squashed";
  const steps = straight ? 1 : Math.max(1, Math.ceil(span / STEP));
  const points = Array.from({ length: steps + 1 }, (_, k) => {
    const [x, y] = bend(look, patient, from + inset + (span * k) / steps, (i + 0.5) * LAYER, i);
    return `${x.toFixed(1)} ${(-y).toFixed(1)}`;
  });
  return `M${points.join("L")}`;
}

/** All strands of a print, bottom layer first. Loose prints never got past their first lines. */
export function strandsOf(look: Look, id: PatientId): string[] {
  const patient = PATIENTS[id];
  const fell = ([a, b]: Stretch, i: number) => look === "sunken" && patient.roofs.some(([from, to, top]) => i > top && a >= from && b <= to);
  const rows = look === "loose" ? [] : patient.rows;
  return rows.map((row, i) => row.filter((stretch) => !fell(stretch, i)).map((stretch) => strand(look, patient, stretch, i)).join(""));
}

/** Where the magnifier looks: x, height above the plate. */
export function focusOf(look: Look, id: PatientId): Point {
  const patient = PATIENTS[id];
  const [left, right, low, high] = patient.gap;
  const base = patient.rows[0][patient.rows[0].length - 1][1];
  const arm = patient.arms[patient.arms.length - 1];
  const roof = patient.roofs[patient.roofs.length - 1];
  const crack = cracksOf(patient)[0];
  const wall = patient.rows[crack][patient.rows[crack].length - 1][1];
  switch (look) {
    case "strings": return [(left + right) / 2, ((low + high + 1) / 2) * LAYER];
    case "splits": return [wall - 14, crack * LAYER + 5];
    case "curl": return [base - 12, 12];
    case "loose": return [94, 14];
    case "squashed": return [base + 5, 7];
    case "ripples": return [wall - 6, crack * LAYER + 8];
    case "droop": return [arm.hinge === "both" ? MID : arm.to - 10, arm.low * LAYER - 10];
    case "sunken": return [(roof[0] + roof[1]) / 2, roof[2] * LAYER - 22];
    default: return [wall - 10, crack * LAYER];
  }
}
