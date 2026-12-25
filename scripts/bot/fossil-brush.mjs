// Lesson-bot solver for fossil-brush: sweeps with the big brush until the stone
// is clean, then builds the name tag tile by tile, through the real UI.
// tools: { page, tid, tap, sleep } (see scripts/lesson-bot.mjs).
export async function solve(q, p, { page, tid, sleep }) {
  const ready = () => page.evaluate(() => Boolean(document.querySelector('[data-testid="fossil-brush-tile-0"]')));
  for (let i = 0; i < 40 && !(await ready()); i++) {
    await tid("fossil-brush-big");
    await sleep(480);
  }
  for (const [slot, piece] of q.answer.split("|").entries()) {
    await tid(`fossil-brush-slot-${slot}`);
    await sleep(60);
    await tid(`fossil-brush-tile-${p.tiles.findIndex((tile) => tile.text === piece)}`);
    await sleep(160);
  }
}
