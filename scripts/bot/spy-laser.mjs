// Lesson-bot solver for spy-laser: works the lab out from what is on the board
// (its own little ray tracer), turns the mirrors with taps, then fires.
// tools: { page, tid, tap, sleep } (see scripts/lesson-bot.mjs).
const STEP = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // up, right, down, left
const other = (slant) => (slant === "/" ? "\\" : "/");
const turned = (dir, slant) => (slant === "/" ? [1, 0, 3, 2] : [3, 2, 1, 0])[dir];

function litGems(p, slants) {
  const lit = new Set();
  const seen = new Set();
  const heads = [[p.laser.cell % p.size, Math.floor(p.laser.cell / p.size), p.laser.dir]];
  while (heads.length > 0) {
    const [x, y, dir] = heads.pop();
    const cell = y * p.size + x;
    const key = `${cell}:${dir}`;
    if (x < 0 || y < 0 || x >= p.size || y >= p.size || p.crates.includes(cell) || seen.has(key)) continue;
    seen.add(key);
    if (p.gems.includes(cell)) lit.add(cell);
    const mirror = p.mirrors.findIndex((item) => item.cell === cell);
    const cube = p.splitter?.cell === cell;
    const out = mirror >= 0 ? [turned(dir, slants[mirror])] : [dir];
    if (cube) out.push(turned(dir, p.splitter.slant));
    for (const next of out) heads.push([x + STEP[next][0], y + STEP[next][1], next]);
  }
  return lit.size;
}

/** The light flies (up to 2 s) and rests 1 s before the report: wait for it. */
async function landed(page, sleep) {
  const report = () => page.evaluate(() => Boolean(document.querySelector(".tl-sheet, [data-testid=lesson-complete]") || window.__mechLab?.sent || window.__game?.getState().session?.result));
  for (let i = 0; i < 40 && !(await report()); i++) await sleep(150);
}

export async function solve(q, p, { page, tid, sleep }) {
  const start = p.mirrors.map((mirror) => mirror.slant);
  for (let mask = 0; mask < 2 ** start.length; mask++) {
    const flips = start.map((_, i) => ((mask >> i) & 1) === 1);
    if (flips.some((flip, i) => flip && p.mirrors[i].bolted)) continue;
    const slants = start.map((slant, i) => (flips[i] ? other(slant) : slant));
    if (litGems(p, slants) < p.gems.length) continue;
    for (let i = 0; i < flips.length; i++) if (flips[i]) { await tid(`spy-laser-mirror-${i}`); await sleep(120); }
    await sleep(200);
    await tid("spy-laser-fire");
    await landed(page, sleep);
    return;
  }
  throw new Error("spy-laser: no way to light every gem");
}
