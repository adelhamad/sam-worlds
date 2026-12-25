// Lesson-bot solver for spy-sneak: taps the squares of the stored solution one
// by one, then GO. tools: { page, tid, tap, sleep } (see scripts/lesson-bot.mjs).
export async function solve(q, p, { tid, sleep }) {
  for (const cell of p.solution.slice(1)) {
    await tid(`spy-sneak-cell-${cell}`);
    await sleep(40);
  }
  await sleep(120);
  await tid("spy-sneak-go");
  // Pogo tiptoes the whole way and the door opens before the answer is sent.
  await sleep((p.solution.length - 1) * 330 + 2000);
}
