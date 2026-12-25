// Icon art — Print Lab (3D printing). 32×32 grid; see geom.ts for the parts.
import { C, circ, ell, rr, soft, type IconArt } from "./geom";

export const PRINT_ART: Record<string, IconArt> = {
  // An open-frame printer: two posts, a top bar, the head, and a print on the bed.
  printer: [
    { b: rr(3.5, 3, 5, 23, 1.8), f: C.steel },
    { b: rr(23.5, 3, 5, 23, 1.8), f: C.steel },
    { b: rr(3.5, 2.5, 25, 5, 2), f: C.slate },
    { b: rr(2, 24, 28, 6, 2.4), f: C.orange },
    { b: soft([[12.5, 24], [13.6, 19.5], [15, 18], [17, 18], [18.4, 19.5], [19.5, 24]], 1), f: C.cyan, w: 1.8 },
    { b: rr(11.5, 8, 9, 6.5, 1.8), f: C.blue, w: 1.9 },
    { b: soft([[13.6, 14.5], [18.4, 14.5], [16, 17.8]], 0.6), f: C.gold, w: 1.4 },
    { d: circ(25.5, 27, 1.2), f: C.cream },
    { s: "M5.4 10V20" },
  ],
  // A reel of filament with its loose end.
  spool: [
    { b: circ(14.5, 15.5, 12.5), f: C.slate },
    { b: circ(14.5, 15.5, 9.4), f: C.orange, w: 1.8 },
    { i: circ(14.5, 15.5, 6.8), w: 0.9, f: "#c96a12", m: false },
    { b: circ(14.5, 15.5, 4.6), f: C.cream, w: 1.8 },
    { d: circ(14.5, 15.5, 1.7) },
    { i: "M20 23C23 29 28 27.5 29.5 22", w: 4.6, m: false },
    { i: "M20 23C23 29 28 27.5 29.5 22", w: 2, f: C.orange, m: 2 },
    { s: "M5.2 13Q6.6 7 12 5" },
  ],
  // The hot end: a steel block, a brass tip and a bead of soft plastic.
  nozzle: [
    { b: rr(11.5, 1.8, 9, 6, 1.4), f: C.steel },
    { i: "M11.5 4.8H20.5", w: 1.4 },
    { b: rr(6.5, 7.5, 19, 9, 2.2), f: C.slate },
    { d: circ(11, 12, 1.7), f: C.red },
    { b: soft([[9.5, 16.5], [22.5, 16.5], [18, 23.5], [14, 23.5]], 1), f: C.gold },
    { b: "M16 23.8C18.4 26.4 19 27.4 19 28.4A3 3 0 0 1 13 28.4C13 27.4 13.6 26.4 16 23.8Z", f: C.orange, w: 1.7 },
    { s: "M9 10H20" },
  ],
  // Three thin slices stacked up.
  layers: [
    { b: soft([[16, 17], [29.5, 23], [16, 29.5], [2.5, 23]], 2), f: C.blueDeep },
    { b: soft([[16, 10], [29.5, 16], [16, 22.5], [2.5, 16]], 2), f: C.blue },
    { b: soft([[16, 2.5], [29.5, 9], [16, 15.5], [2.5, 9]], 2), f: C.sky },
    { s: "M7.5 8.8L15 5.2" },
  ],
  // A sturdy column (helper posts).
  pillar: [
    { b: rr(9, 7, 14, 19, 1), f: C.cream },
    { i: "M13 10V23M16 10V23M19 10V23", w: 1.4, f: "#cdb98e", m: false },
    { b: rr(4.5, 2.5, 23, 6, 2.2), f: C.sand },
    { b: rr(6.5, 23.5, 19, 4, 1.4), f: C.sand },
    { b: rr(3.5, 27, 25, 3.5, 1.4), f: C.woodLight, w: 1.8 },
    { s: "M7.5 4.8H18" },
  ],
  stethoscope: [
    { i: "M7 4.5V11C7 15.5 9.5 18 12.5 18S18 15.5 18 11V4.5", w: 5.6, m: false },
    { i: "M7 4.5V11C7 15.5 9.5 18 12.5 18S18 15.5 18 11V4.5", w: 2.4, f: C.red, m: 2.4 },
    { i: "M12.5 18V21.5C12.5 30 24.5 30 24.5 21.5V18", w: 5.6, m: false },
    { i: "M12.5 18V21.5C12.5 30 24.5 30 24.5 21.5V18", w: 2.4, f: C.red, m: 2.4 },
    { d: circ(7, 4, 2.2) },
    { d: circ(18, 4, 2.2) },
    { b: circ(24.5, 14.5, 5.2), f: C.steel },
    { b: circ(24.5, 14.5, 2), f: C.cream, w: 1.4 },
  ],
  // One toy block seen from a corner.
  cube: [
    { b: soft([[16, 2.5], [28.5, 9], [16, 15.5], [3.5, 9]], 1.6), f: "#ffe29a" },
    { b: soft([[3.5, 9], [16, 15.5], [16, 29.5], [3.5, 23]], 1.6), f: C.gold },
    { b: soft([[28.5, 9], [16, 15.5], [16, 29.5], [28.5, 23]], 1.6), f: C.goldDeep },
    { s: "M8.5 8.6L15 5.2" },
  ],
  // A strip of film with a play mark (watch the show again).
  film: [
    { b: rr(2.5, 5, 27, 22, 3), f: C.slate },
    { d: `${rr(5, 7.4, 3.4, 2.8, 0.8)}${rr(11.2, 7.4, 3.4, 2.8, 0.8)}${rr(17.4, 7.4, 3.4, 2.8, 0.8)}${rr(23.6, 7.4, 3.4, 2.8, 0.8)}`, f: C.cream },
    { d: `${rr(5, 21.8, 3.4, 2.8, 0.8)}${rr(11.2, 21.8, 3.4, 2.8, 0.8)}${rr(17.4, 21.8, 3.4, 2.8, 0.8)}${rr(23.6, 21.8, 3.4, 2.8, 0.8)}`, f: C.cream },
    { b: rr(5, 12, 22, 8, 1.6), f: C.sky, w: 1.6 },
    { b: soft([[13.5, 11.5], [21.5, 16], [13.5, 20.5]], 1.2), f: C.gold, w: 1.8 },
    { a: ell(8.5, 14, 1.8, 0.9), f: C.white, o: 0.8 },
  ],
};
