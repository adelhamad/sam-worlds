// Lesson-bot solver for fossil-tracks: does what a child would, through the real UI.
// tools: { page, tid, tap, sleep } (see scripts/lesson-bot.mjs).
export async function solve(q, p, { tid, sleep }) {
  for (const sq of q.answer.split("-")) {
    await tid(`fossil-tracks-sq-${sq}`);
    await sleep(120);
  }
}
