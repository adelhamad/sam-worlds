// Lesson-bot solver for fossil-find: taps every bone square once, and one
// square to "empty", through the real UI (already dug squares stay as they are).
// tools: { page, tid, tap, sleep } (see scripts/lesson-bot.mjs).
export async function solve(q, p, { tid, sleep }) {
  const bones = [...q.answer.replaceAll("/", "")].map((digit) => digit === "1");
  const given = new Set(p.given.map(([cell]) => cell));
  const empty = bones.findIndex((bone, cell) => !bone && !given.has(cell));
  for (let cell = 0; cell < bones.length; cell++) {
    if (given.has(cell) || (!bones[cell] && cell !== empty)) continue;
    await tid(`fossil-find-${cell}`);
    if (cell === empty) { await sleep(40); await tid(`fossil-find-${cell}`); }
    await sleep(40);
  }
}
