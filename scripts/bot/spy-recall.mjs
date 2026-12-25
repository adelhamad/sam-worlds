// Lesson-bot solver for spy-recall: does what a child would, through the real UI.
// tools: { page, tid, tap, sleep } (see scripts/lesson-bot.mjs).
export async function solve(q, p, { page, tid, sleep }) {
  const view = (name) => page.waitForFunction(
    (want) => document.querySelector(".spy-recall-play")?.getAttribute("data-view") === want
      && !document.querySelector(".spy-recall-play.is-busy"),
    { timeout: 8000 }, name,
  );
  await view("before");
  await tid("spy-recall-ready");
  await view("after");
  // One more look is always allowed and must not disturb the answer.
  if (p.level === 2) {
    await tid("spy-recall-again");
    await view("before");
    await tid("spy-recall-ready");
    await view("after");
  }
  for (const [place, thing] of p.after.entries()) {
    if (thing && thing !== p.before[place]) await tid(`spy-recall-place-${place}`);
  }
  for (const [place, thing] of p.before.entries()) {
    if (!thing || p.after.includes(thing)) continue;
    await tid(`spy-recall-tray-${thing}`);
    await sleep(120);
    await tid(`spy-recall-place-${place}`);
    await sleep(120);
  }
  await sleep(300);
}
