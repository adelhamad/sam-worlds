// Timed motions of the 3D scene. One clock, driven by the scene's own frames;
// every promise resolves, also when a newer motion takes over or the scene goes.
export type Ease = (t: number) => number;

export const easeInOut: Ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const easeOut: Ease = (t) => 1 - (1 - t) ** 3;
export const linear: Ease = (t) => t;
/** Falls over like a real thing: slow, then fast, then one small bounce. */
export const fall: Ease = (t) => {
  if (t < 0.72) return (t / 0.72) ** 2.4;
  const u = (t - 0.72) / 0.28;
  return 1 - 0.055 * Math.sin(u * Math.PI) * (1 - u * 0.4);
};

interface Move {
  ms: number;
  gone: number;
  ease: Ease;
  step: (t: number) => void;
  done: () => void;
}

export class Motion {
  private moves = new Map<string, Move>();
  private closed = false;

  /** `still`: jump straight to the end (reduced motion). */
  constructor(readonly still: boolean, private wake: () => void) {}

  get busy(): boolean {
    return this.moves.size > 0;
  }

  has(key: string): boolean {
    return this.moves.has(key);
  }

  /** Runs `step` from 0 to 1. A newer motion with the same key takes over from wherever the old one is. */
  run(key: string, ms: number, step: (t: number) => void, ease: Ease = easeInOut): Promise<void> {
    this.stop(key);
    if (this.closed) return Promise.resolve();
    this.wake();
    if (this.still || ms <= 0) {
      step(1);
      return Promise.resolve();
    }
    return new Promise((done) => {
      this.moves.set(key, { ms, gone: 0, ease, step, done });
    });
  }

  /** Stops where it is. */
  stop(key: string) {
    const move = this.moves.get(key);
    this.moves.delete(key);
    move?.done();
  }

  /** Jumps to the end. */
  finish(key: string) {
    const move = this.moves.get(key);
    if (!move) return;
    this.moves.delete(key);
    move.step(1);
    move.done();
  }

  tick(ms: number) {
    for (const [key, move] of [...this.moves]) {
      if (this.moves.get(key) !== move) continue;
      move.gone += ms;
      const t = Math.min(1, move.gone / move.ms);
      if (t >= 1) this.moves.delete(key);
      move.step(t >= 1 ? 1 : move.ease(t));
      if (t >= 1) move.done();
    }
  }

  close() {
    this.closed = true;
    for (const key of [...this.moves.keys()]) this.stop(key);
  }
}
