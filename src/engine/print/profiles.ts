// Outlines of turned chess-like pieces, as one radius per row (bottom first):
// a wide foot, a thinner neck, a head that swells again and a top. Rows only
// step out by one at a time, so every piece could be printed without supports.
const store = new Map<string, number[][]>();

const falls = (rows: number[]) => rows.every((r, i) => i === 0 || r <= rows[i - 1]);

/** Foot falls to the neck, the neck climbs to the head, the head falls to the top. */
export function chessLike(rows: number[]): boolean {
  const neck = Math.min(...rows.slice(0, -1));
  const at = rows.indexOf(neck);
  if (at < 1 || !falls(rows.slice(0, at + 1)) || rows[0] !== Math.max(...rows)) return false;
  const after = rows.slice(at);
  const head = Math.max(...after);
  const top = after.lastIndexOf(head);
  const climb = after.slice(0, after.indexOf(head) + 1);
  const steady = climb.every((r, i) => i === 0 || (r >= climb[i - 1] && r - climb[i - 1] <= 1));
  return head > neck && rows[0] > neck && steady && falls(after.slice(after.indexOf(head))) && top >= 1;
}

/** All chess-like outlines with this many rows and radii 1..maxR, the foot as wide as can be. */
export function chessProfiles(length: number, maxR: number): number[][] {
  const key = `${length}:${maxR}`;
  const known = store.get(key);
  if (known) return known;
  let all: number[][] = [[maxR]];
  for (let row = 1; row < length; row++) all = all.flatMap((rows) => Array.from({ length: maxR }, (_, r) => [...rows, r + 1]));
  const out = all.filter(chessLike);
  store.set(key, out);
  return out;
}
