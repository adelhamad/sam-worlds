// Lesson-bot solver for fossil-map: does what a child would, through the real UI.
// tools: { page, tid, tap, sleep } (see scripts/lesson-bot.mjs).
const STEP = { n: [0, 1], e: [1, 0], s: [0, -1], w: [-1, 0] };

/** Follow the directions on the map to a square name such as "C4". */
function follow(p) {
  if (p.square) return p.square;
  let { col, row } = p.landmarks.find((mark) => mark.kind === p.from);
  for (const { dir, n } of p.legs) {
    col += STEP[dir][0] * n;
    row += STEP[dir][1] * n;
  }
  return `${String.fromCharCode(65 + col)}${row + 1}`;
}

export async function solve(q, p, { tid, sleep }) {
  await tid(`fossil-map-${follow(p)}`);
  await sleep(500); // the flag lands
}
