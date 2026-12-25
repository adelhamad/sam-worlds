// Lesson-bot solver for fossil-build: taps each bone, then its spot.
export async function solve(q, p, { tid, sleep }) {
  for (const spot of p.spots) {
    const index = p.tray.findIndex((loose) => loose.bone === spot && loose.species === p.species);
    await tid(`fossil-build-bone-${index}`);
    await sleep(60);
    await tid(`fossil-build-spot-${spot}`);
    await sleep(120);
  }
  // The last bone settles, the skeleton stands up, then the puzzle submits itself.
  await sleep(1900);
}
