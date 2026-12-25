// Lesson-bot solver for spy-suspect: folds down everyone but the answer (after one
// card turned over and back, as a child would try), then the shell presses CHECK.
// tools: { page, tid, tap, sleep } (see scripts/lesson-bot.mjs).
export async function solve(q, p, { tid, sleep }) {
  const keep = Number(q.answer.replace("card-", "")) - 1;
  await tid(`spy-suspect-card-${keep}`);
  await sleep(120);
  await tid(`spy-suspect-card-${keep}`);
  for (let i = 0; i < p.suspects.length; i++) {
    if (i === keep) continue;
    await sleep(60);
    await tid(`spy-suspect-card-${i}`);
  }
  await sleep(120);
}
