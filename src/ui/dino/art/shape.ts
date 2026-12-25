// Turns the hand-placed points of the dinosaur data files into SVG paths, and
// builds the repeated bone shapes (vertebrae, ribs, long bones, toes) from a few
// numbers. Pure geometry: no React.
export type Pt = [number, number];

/** One painted shape of a skeleton part. */
export interface BonePrim {
  d: string;
  /** bone = cream with an ink edge · hole = dark opening · line = a cream stroke with an ink edge · crack = thin ink line. */
  paint: "bone" | "hole" | "line" | "crack";
  /** Stroke width of a `line`. */
  w?: number;
  /** Points the bounding box is measured from. */
  pts: Pt[];
}

const r1 = (n: number) => Math.round(n * 10) / 10;

interface Knot { p: Pt; sharp: boolean }

/** "x,y x,y! …" → knots; "!" marks a sharp corner. */
function knots(text: string): Knot[] {
  return text.trim().split(/\s+/).map((item) => {
    const [x, y] = item.replace("!", "").split(",").map(Number);
    return { p: [x, y], sharp: item.endsWith("!") };
  });
}

export const points = (text: string): Pt[] => knots(text).map((knot) => knot.p);

function spline(list: Knot[], closed: boolean): string {
  const n = list.length;
  const at = (i: number) => (closed ? list[(i + n) % n] : list[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${r1(list[0].p[0])},${r1(list[0].p[1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const out: Pt = b.sharp ? b.p : [b.p[0] + (c.p[0] - a.p[0]) / 6, b.p[1] + (c.p[1] - a.p[1]) / 6];
    const into: Pt = c.sharp ? c.p : [c.p[0] - (e.p[0] - b.p[0]) / 6, c.p[1] - (e.p[1] - b.p[1]) / 6];
    d += `C${r1(out[0])},${r1(out[1])} ${r1(into[0])},${r1(into[1])} ${r1(c.p[0])},${r1(c.p[1])}`;
  }
  return closed ? `${d}Z` : d;
}

/** A smooth closed shape through the points (raw paths starting with "M" pass through). */
export const blob = (text: string): string => (text.startsWith("M") ? text : spline(knots(text), true));
/** A smooth open line through the points. */
export const line = (text: string): string => (text.startsWith("M") ? text : spline(knots(text), false));

const through = (pts: Pt[], closed = true) => spline(pts.map((p) => ({ p, sharp: false })), closed);

/** `count` places spread evenly along a smooth line, each with its direction. */
function along(text: string, count: number): { p: Pt; angle: number; gap: number }[] {
  const pts = points(text);
  const fine: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, e] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
    for (let s = 0; s < 16; s++) {
      const t = s / 16;
      const mix = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t * t * t);
      fine.push([mix(0), mix(1)]);
    }
  }
  fine.push(pts[pts.length - 1]);
  const steps = [0];
  for (let i = 1; i < fine.length; i++) steps.push(steps[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  const total = steps[steps.length - 1];
  return Array.from({ length: count }, (_, k) => {
    const want = ((k + 0.5) / count) * total;
    const i = Math.min(fine.length - 1, Math.max(1, steps.findIndex((step) => step >= want)));
    const share = (want - steps[i - 1]) / (steps[i] - steps[i - 1] || 1);
    const [a, b] = [fine[i - 1], fine[i]];
    return { p: [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share], angle: Math.atan2(b[1] - a[1], b[0] - a[0]), gap: total / count };
  });
}

/** Local (along, across) → picture coordinates. */
const place = ([x, y]: Pt, angle: number) => ([u, v]: Pt): Pt => [x + u * Math.cos(angle) - v * Math.sin(angle), y + u * Math.sin(angle) + v * Math.cos(angle)];

const prim = (pts: Pt[], paint: BonePrim["paint"] = "bone"): BonePrim => ({ d: through(pts), paint, pts });

/** A hand-drawn piece of bone. */
export const shape = (text: string): BonePrim => ({ d: blob(text), paint: "bone", pts: points(text) });
/** An opening in a bone (eye socket, nostril). */
export const hole = (text: string): BonePrim => ({ d: blob(text), paint: "hole", pts: points(text) });
/** A thin groove. */
export const crack = (text: string): BonePrim => ({ d: line(text), paint: "crack", pts: points(text) });

/** Pointed teeth between two points of a jaw; `size` < 0 points up. */
export function teeth(x1: number, y1: number, x2: number, y2: number, count: number, size: number): BonePrim {
  let d = `M${x1},${y1}`;
  for (let i = 0; i < count; i++) {
    const at = (t: number): Pt => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
    const [mx, my] = at((i + 0.5) / count);
    const [ex, ey] = at((i + 1) / count);
    d += `L${r1(mx)},${r1(my + size)}L${r1(ex)},${r1(ey)}`;
  }
  return { d: `${d}Z`, paint: "bone", pts: [[x1, y1 + size], [x2, y2 + size]] };
}

/** A row of back bones along a line drawn from right to left; heights go `from` → `to`, `spike` = how tall the top spines are. */
export function spine(text: string, count: number, from: number, to: number, spike = 0.7): BonePrim[] {
  return along(text, count).map(({ p, angle, gap }, i) => {
    const h = from + ((to - from) * i) / Math.max(1, count - 1);
    const half = gap * 0.47;
    const put = place(p, angle);
    // Drawn right to left, so "up" is +v.
    const local: Pt[] = [[-half, -h * 0.4], [half, -h * 0.4], [half * 0.72, 0], [half, h * 0.36], [half * 0.7, h * (0.45 + spike)], [half * 0.05, h * (0.4 + spike)], [-half, h * 0.36], [-half * 0.72, 0]];
    return prim(local.map(put));
  });
}

/** Rib bows hanging from a back line down to a belly line. */
export function ribs(back: string, belly: string, count: number, width: number, bulge = 9): BonePrim[] {
  const tops = along(back, count);
  const ends = along(belly, count);
  return tops.map(({ p }, i) => {
    const end = ends[i].p;
    const mid: Pt = [(p[0] + end[0]) / 2 - bulge, p[1] + (end[1] - p[1]) * 0.5];
    const pts: Pt[] = [p, mid, end];
    return { d: through(pts, false), paint: "line", w: width, pts };
  });
}

/** One long bone with knobbly ends. */
function long([x1, y1]: Pt, [x2, y2]: Pt, w: number): BonePrim {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const k = Math.min(w * 0.85, len * 0.3);
  const end = (flip: number, base: number): Pt[] => ([[1.3, -0.5], [0.3, -0.95], [-0.45, -0.5], [-0.12, 0], [-0.45, 0.5], [0.3, 0.95], [1.3, 0.5]] as Pt[]).map(([u, v]) => [base + flip * u * k, flip * v * k]);
  return prim([...end(1, 0), ...end(-1, len)].map(place([x1, y1], Math.atan2(y2 - y1, x2 - x1))));
}

/** A chain of long bones through the joints; widths taper by `taper` per bone. */
export function limb(joints: string, w: number, taper = 0.82): BonePrim[] {
  const pts = points(joints);
  return pts.slice(1).map((to, i) => long(pts[i], to, w * taper ** i)).reverse();
}

/** Toes (or fingers) from one joint to each tip, ending in a small claw. */
export function toes(from: string, tips: string, w: number): BonePrim[] {
  const [start] = points(from);
  return points(tips).map((tip) => {
    const angle = Math.atan2(tip[1] - start[1], tip[0] - start[0]);
    const len = Math.hypot(tip[0] - start[0], tip[1] - start[1]);
    return prim(([[0, -w / 2], [len * 0.55, -w * 0.42], [len, 0], [len * 0.55, w * 0.42], [0, w / 2]] as Pt[]).map(place(start, angle)));
  });
}

/** A kite-shaped back plate standing on (x, y), leaning by `lean` degrees. */
export function kite(x: number, y: number, h: number, lean = 0): string {
  const put = place([x, y], (lean * Math.PI) / 180);
  const local: Pt[] = [[-h * 0.2, h * 0.12], [-h * 0.42, -h * 0.48], [0, -h], [h * 0.42, -h * 0.48], [h * 0.2, h * 0.12]];
  return local.map(put).map(([px, py], i) => `${r1(px)},${r1(py)}${i === 2 ? "!" : ""}`).join(" ");
}

export interface Box { x: number; y: number; w: number; h: number }

export function boxOf(prims: BonePrim[], pad: number): Box {
  const pts = prims.flatMap((item) => item.pts);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x, y] = [Math.min(...xs) - pad, Math.min(...ys) - pad];
  return { x, y, w: Math.max(...xs) + pad - x, h: Math.max(...ys) + pad - y };
}
