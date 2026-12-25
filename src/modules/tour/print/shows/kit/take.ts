// One "take" of a beat: what a scene script may do, and a clean way to stop it.
// A scene is a plain async function. When the child leaves the beat the take is
// cut: every await inside it then simply never comes back, so no scene has to
// ask "am I still wanted?" after each step.
import type { Solid } from "../../../../../engine/print/types";
import type { ModelLook, PrintViewHandle } from "../../three/api";
import { NO_VIEW } from "../../three/noView";

export type Ease = (t: number) => number;
export const smooth: Ease = (t) => t * t * (3 - 2 * t);
export const steady: Ease = (t) => t;

/** Models on stage: id → its solids and how they look. Keep the solids arrays as constants: same array = not built again. */
export type Cast = Record<string, [solids: Solid[], look?: ModelLook]>;

export interface Take<A> {
  /** The 3D view. Its promises never come back once the take is cut. */
  v: PrintViewHandle;
  /** Reduced motion: waits are nothing, tweens jump to their end, loops run once. */
  still: boolean;
  wait: (ms: number) => Promise<void>;
  /** `step` runs on every frame with 0 … 1. */
  tween: (ms: number, step: (t: number) => void, ease?: Ease) => Promise<void>;
  /** Again and again until the take is cut (once when still). */
  loop: (round: (n: number) => Promise<void>) => Promise<void>;
  /** Exactly these models, whole, each in its place; everything else leaves the stage: lines, star, nozzle, sheet, arrows. */
  cast: (models: Cast) => void;
  /** Changes the drawn part of the picture (what `film.art` holds). */
  show: (patch: Partial<A>) => void;
  /** The drawn part as it is now. */
  art: () => A;
}

export type Scene<A> = (take: Take<A>) => Promise<void> | void;

interface OnStage {
  solids: Solid[];
  look: string;
}

/** Which models a view holds; lives as long as the view does. */
export type Register = Map<string, OnStage>;

const never = () => new Promise<never>(() => {});

/** The view, but its promises stay silent once `live()` is false, and it keeps the register. */
function watched(view: PrintViewHandle, register: Register, live: () => boolean): PrintViewHandle {
  const names = Object.keys(NO_VIEW) as Array<keyof PrintViewHandle>;
  const out = Object.fromEntries(names.map((name) => {
    const real = view[name] as (...args: unknown[]) => unknown;
    return [name, (...args: unknown[]) => {
      if (!live()) return never();
      const answer = real(...args);
      return answer instanceof Promise ? answer.then(() => (live() ? undefined : never())) : answer;
    }];
  })) as unknown as PrintViewHandle;
  const note = (id: string, solids: Solid[], look?: ModelLook) => register.set(id, { solids, look: lookKey(look) });
  return {
    ...out,
    setModel: (id, solids, look) => { note(id, solids, look); out.setModel(id, solids, look); },
    removeModel: (id) => { register.delete(id); out.removeModel(id); },
    tipModel: (id, way, solids, look, ms) => { note(id, solids, look); return out.tipModel(id, way, solids, look, ms); },
  };
}

const lookKey = (look: ModelLook = {}) => JSON.stringify({ ...look, at: undefined });

function putCast(v: PrintViewHandle, register: Register, models: Cast) {
  v.setCut(null);
  v.setPlane(null);
  v.setStar(null);
  v.setAxes(false);
  v.glow(null);
  v.clearLines();
  void v.setNozzle(null, 500);
  for (const id of [...register.keys()]) if (!models[id]) v.removeModel(id);
  for (const [id, [solids, look]] of Object.entries(models)) {
    const had = register.get(id);
    if (had && had.solids === solids && had.look === lookKey(look)) void v.moveModel(id, look?.at ?? [0, 0, 0], 0);
    else v.setModel(id, solids, look);
  }
}

export function startTake<A>(view: PrintViewHandle, register: Register, still: boolean, desk: Pick<Take<A>, "show" | "art">): { take: Take<A>; cut: () => void } {
  let on = true;
  const live = () => on;
  const v = watched(view, register, live);
  const timers = new Set<number>();
  let frames = 0;
  const running = new Map<number, number>();

  const wait = (ms: number) => new Promise<void>((done) => {
    const id = window.setTimeout(() => { timers.delete(id); done(); }, still ? 0 : ms);
    timers.add(id);
  });
  const tween: Take<A>["tween"] = (ms, step, ease = smooth) => {
    if (still || ms <= 0) {
      step(1);
      return Promise.resolve();
    }
    return new Promise<void>((done) => {
      const key = (frames += 1);
      let gone = 0;
      let last = performance.now();
      const frame = (now: number) => {
        // A slow frame or a sleeping tab does not swallow the motion.
        gone += Math.min(90, Math.max(0, now - last));
        last = now;
        const t = Math.min(1, gone / ms);
        step(t >= 1 ? 1 : ease(t));
        if (t < 1) {
          running.set(key, requestAnimationFrame(frame));
          return;
        }
        running.delete(key);
        done();
      };
      running.set(key, requestAnimationFrame(frame));
    });
  };
  const take: Take<A> = {
    v, still, wait, tween,
    loop: async (round) => {
      for (let n = 0; n === 0 || !still; n++) {
        await round(n);
        // A round without any waiting must not freeze the page.
        await wait(16);
      }
    },
    cast: (models) => putCast(v, register, models),
    show: (patch) => { if (on) desk.show(patch); },
    art: desk.art,
  };
  return {
    take,
    cut: () => {
      on = false;
      timers.forEach((id) => window.clearTimeout(id));
      running.forEach((id) => cancelAnimationFrame(id));
    },
  };
}
