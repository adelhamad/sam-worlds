// Where the nozzle goes while it prints one layer: round the walls of the cut
// first, then back and forth over the inside — like a real slicer's path.
type Pt = [number, number];

interface Piece {
  triangles: Float32Array;
  at: readonly [number, number, number];
}

/** The walls of the model at height z, as short directed lines. */
function walls(pieces: Piece[], z: number): Array<[Pt, Pt]> {
  const out: Array<[Pt, Pt]> = [];
  for (const { triangles: t, at } of pieces) {
    const h = z - at[2];
    for (let i = 0; i < t.length; i += 9) {
      const hit: Pt[] = [];
      for (let k = 0; k < 3; k++) {
        const [a, b] = [i + k * 3, i + ((k + 1) % 3) * 3];
        if (t[a + 2] > h === t[b + 2] > h) continue;
        const part = (h - t[a + 2]) / (t[b + 2] - t[a + 2]);
        hit.push([t[a] + (t[b] - t[a]) * part + at[0], t[a + 1] + (t[b + 1] - t[a + 1]) * part + at[1]]);
      }
      if (hit.length === 2) out.push([hit[0], hit[1]]);
    }
  }
  return out;
}

const spot = ([x, y]: Pt) => `${Math.round(x * 20)},${Math.round(y * 20)}`;

/** Lines end to end → closed walks. */
function loops(lines: Array<[Pt, Pt]>): Pt[][] {
  const at = new Map<string, number[]>();
  lines.forEach((line, i) => line.forEach((p) => at.set(spot(p), [...(at.get(spot(p)) ?? []), i])));
  const used = new Set<number>();
  const out: Pt[][] = [];
  lines.forEach((line, first) => {
    if (used.has(first)) return;
    used.add(first);
    const walk = [line[0], line[1]];
    for (;;) {
      const end = walk[walk.length - 1];
      const next = at.get(spot(end))?.find((i) => !used.has(i));
      if (next === undefined) break;
      used.add(next);
      walk.push(spot(lines[next][0]) === spot(end) ? lines[next][1] : lines[next][0]);
    }
    if (walk.length > 3) out.push(walk);
  });
  return out;
}

/** Back and forth across the inside. */
function fill(lines: Array<[Pt, Pt]>, gap: number): Pt[] {
  const ys = lines.flatMap(([a, b]) => [a[1], b[1]]);
  const [low, high] = [Math.min(...ys), Math.max(...ys)];
  const out: Pt[] = [];
  let flip = false;
  for (let y = low + gap; y < high - gap * 0.4; y += gap) {
    const xs = lines.filter(([a, b]) => a[1] > y !== b[1] > y).map(([a, b]) => a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]));
    if (xs.length < 2) continue;
    const row: Pt[] = [[Math.min(...xs) + gap * 0.3, y], [Math.max(...xs) - gap * 0.3, y]];
    out.push(...(flip ? row.reverse() : row));
    flip = !flip;
  }
  return out;
}

/** The whole path at height z, ready to be asked "where after a part t (0 … 1)?". */
export function layerPath(pieces: Piece[], z: number, gap: number): ((t: number) => Pt) | null {
  const lines = walls(pieces, z);
  if (lines.length < 3) return null;
  const points = [...loops(lines).flat(), ...fill(lines, gap)];
  if (points.length < 2) return null;
  const along = [0];
  for (let i = 1; i < points.length; i++) along.push(along[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const total = along[along.length - 1];
  return (t) => {
    const want = total * Math.min(1, Math.max(0, t));
    let i = 1;
    while (i < along.length - 1 && along[i] < want) i++;
    const part = Math.min(1, Math.max(0, (want - along[i - 1]) / Math.max(1e-6, along[i] - along[i - 1])));
    return [points[i - 1][0] + (points[i][0] - points[i - 1][0]) * part, points[i - 1][1] + (points[i][1] - points[i - 1][1]) * part];
  };
}
