// A scene that keeps up with the child's fingers: it reads the drawn part of
// the film every frame and acts when something in it has changed. It ends with
// the take, like every other wait.
import type { Take } from "../kit/take";

export async function follow<A, T>(take: Take<A>, read: (art: A) => T, act: (now: T, before: T | undefined) => void): Promise<never> {
  let before: T | undefined;
  for (;;) {
    const now = read(take.art());
    if (now !== before) act(now, before);
    before = now;
    await new Promise((next) => { requestAnimationFrame(next); });
    await take.wait(0);
  }
}

/** Follows a number softly: `put` gets every place on its way there. */
export async function glide<A>(take: Take<A>, read: (art: A) => number, put: (now: number) => void): Promise<never> {
  let at = read(take.art());
  put(at);
  for (;;) {
    const goal = read(take.art());
    if (goal !== at) {
      at = take.still || Math.abs(goal - at) < 0.02 ? goal : at + (goal - at) * 0.24;
      put(at);
    }
    await new Promise((next) => { requestAnimationFrame(next); });
    await take.wait(0);
  }
}
