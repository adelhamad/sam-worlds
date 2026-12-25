// Lesson-bot solver for fossil-measure: does what a child would, through the real UI.
// tools: { page, tid, tap, sleep } (see scripts/lesson-bot.mjs).
const rulerAt = (page) => page.$eval('[data-testid="fossil-measure-mat"]', (mat) => Number(mat.dataset.at));

export async function solve(q, p, { page, tid, sleep }) {
  // Lay zero on the start of every find in turn, with the arrow buttons.
  if (!p.ruler.stuck) for (const { at } of p.items) {
    for (let i = 0; i < 24; i++) {
      const now = await rulerAt(page);
      if (Math.abs(now - at) < 0.01) break;
      await tid(now < at ? "fossil-measure-right" : "fossil-measure-left");
      await sleep(60);
    }
    if (Math.abs((await rulerAt(page)) - at) >= 0.01) throw new Error("fossil-measure: zero never reached the start");
  }
  // Read the lengths and put them together.
  const lens = p.items.map((item) => item.len);
  const red = p.items.find((item) => item.tone === "red")?.len;
  const length = p.mode === "compare" ? red - Math.min(...lens) : lens.reduce((sum, len) => sum + len, 0);
  for (const digit of String(length)) {
    await tid(`num-${digit}`);
    await sleep(80);
  }
}
