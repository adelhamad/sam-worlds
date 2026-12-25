// Small drawing helpers for the chess pieces: smooth outlines, and the rule
// that nothing leans out by more than 45 degrees (it would droop). Pure.
export type Pt = [number, number];

/** A half outline, drawn bottom to top as [radius, z]. */
export class Lathe {
  readonly points: Pt[] = [];

  constructor(r: number, z: number) {
    this.points.push([r, z]);
  }

  private get last(): Pt {
    return this.points[this.points.length - 1];
  }

  to(r: number, z: number): this {
    this.points.push([r, z]);
    return this;
  }

  /** A smooth bend that heads for (cr, cz) and ends at (r, z). */
  bend(cr: number, cz: number, r: number, z: number, steps = 12): this {
    const [r0, z0] = this.last;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      this.points.push([u * u * r0 + 2 * u * t * cr + t * t * r, u * u * z0 + 2 * u * t * cz + t * t * z]);
    }
    return this;
  }

  /** A round ring, like a bead on a string: out to `r` and back in to `end`. */
  bead(r: number, z: number, end = this.last[0], steps = 12): this {
    const [r0, z0] = this.last;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const base = r0 + (end - r0) * t;
      const a = t * Math.PI;
      this.points.push([base + (r - Math.max(r0, end)) * Math.sin(a), z0 + ((1 - Math.cos(a)) / 2) * (z - z0)]);
    }
    return this;
  }
}

/** Fills in below everything that leans out too far, so it prints without helper posts. */
export function holdUp(points: Pt[]): Pt[] {
  const fine: Pt[] = [];
  points.forEach(([r, z], i) => {
    if (i === 0) {
      fine.push([r, z]);
      return;
    }
    const [r0, z0] = points[i - 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(r - r0, z - z0) / 0.4));
    for (let k = 1; k <= steps; k++) fine.push([r0 + ((r - r0) * k) / steps, z0 + ((z - z0) * k) / steps]);
  });
  for (let i = fine.length - 2; i >= 0; i--) {
    fine[i][0] = Math.max(fine[i][0], fine[i + 1][0] - Math.max(0, fine[i + 1][1] - fine[i][1]) * 0.98);
  }
  return simplify(fine, 0.015);
}

/** Leaves out points that make no visible difference (Douglas–Peucker). */
export function simplify(points: Pt[], tolerance: number): Pt[] {
  if (points.length < 3) return points;
  const [a, b] = [points[0], points[points.length - 1]];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  let far = 0;
  let at = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const off = Math.abs((b[0] - a[0]) * (a[1] - y) - (a[0] - x) * (b[1] - a[1])) / length;
    if (off > far) [far, at] = [off, i];
  }
  if (far <= tolerance) return [a, b];
  return [...simplify(points.slice(0, at + 1), tolerance), ...simplify(points.slice(at), tolerance).slice(1)];
}

/** A closed smooth line through the points; a point marked `true` stays a sharp corner. */
export function smoothLoop(marks: Array<[number, number, boolean?]>, steps = 6): Pt[] {
  const n = marks.length;
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const [p1, p2] = [marks[i], marks[(i + 1) % n]];
    const p0 = p1[2] ? p1 : marks[(i + n - 1) % n];
    const p3 = p2[2] ? p2 : marks[(i + 2) % n];
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const mix = (axis: 0 | 1) => {
        const [m1, m2] = [(p2[axis] - p0[axis]) / 2, (p3[axis] - p1[axis]) / 2];
        const [t2, t3] = [t * t, t * t * t];
        return (2 * t3 - 3 * t2 + 1) * p1[axis] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * p2[axis] + (t3 - t2) * m2;
      };
      out.push([mix(0), mix(1)]);
    }
  }
  return out;
}

/** The outline pulled in by `by` mm all round (counter-clockwise outlines; small distances only). */
export function inset(points: Pt[], by: number): Pt[] {
  const n = points.length;
  return points.map(([x, y], i) => {
    const [px, py] = points[(i + n - 1) % n];
    const [qx, qy] = points[(i + 1) % n];
    const [ax, ay] = unit(x - px, y - py);
    const [bx, by2] = unit(qx - x, qy - y);
    const [nx, ny] = unit(-(ay + by2), ax + bx);
    const lean = Math.max(0.5, nx * -ay + ny * ax);
    return [x + (nx * by) / lean, y + (ny * by) / lean];
  });
}

function unit(x: number, y: number): Pt {
  const length = Math.hypot(x, y) || 1;
  return [x / length, y / length];
}
