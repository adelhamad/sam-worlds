// Lesson-bot solver for fossil-build: does what a child would, through the real UI.
// tools: { page, tid, tap, sleep } (see scripts/lesson-bot.mjs).
export async function solve(q, p, { tid }) {
  await tid("fossil-build-tap");
}
