// Lesson-bot solver for spy-cipher: does what a child would, through the real UI.
// tools: { page, tid, tap, sleep } (see scripts/lesson-bot.mjs).
export async function solve(q, p, { tid, sleep }) {
  // Turn the wheel first (by the order, or by the clue).
  const clicks = p.clue ? (p.clue.code.charCodeAt(0) - p.clue.plain.charCodeAt(0) + 26) % 26 : (p.turn ?? 0);
  for (let i = 0; i < clicks; i++) { await tid("spy-cipher-right"); await sleep(120); }
  // One slip, taken back, so the backspace key is exercised too.
  await tid(`spy-cipher-key-${p.letters[0]}`);
  await sleep(100);
  await tid("spy-cipher-erase");
  await sleep(100);
  for (const letter of q.answer.replaceAll(" ", "")) { await tid(`spy-cipher-key-${letter}`); await sleep(110); }
}
