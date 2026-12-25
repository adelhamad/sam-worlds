// Lesson-bot solver for spy-safe: turns every dial up to the code's digit, one click at a time.
// tools: { page, tid, tap, sleep } (see scripts/lesson-bot.mjs).
export async function solve(q, p, { tid, sleep }) {
  const code = q.answer.split("-").map(Number);
  for (let dial = 0; dial < code.length; dial++) {
    for (let clicks = p.digits.indexOf(code[dial]); clicks > 0; clicks--) {
      await tid(`spy-safe-up-${dial}`);
      await sleep(60);
    }
  }
}
