// Tipping the model, one quarter turn at a time. The answer is known the moment
// he taps; the picture follows, and one more tap may wait for its turn.
import { useCallback, useEffect, useRef, useState } from "react";
import type { Tumble, Vox } from "../../../../engine/print/types";
import { drooping, tumble } from "../../../../engine/print/vox";
import { flatSound } from "../art2d/flatSound";
import { PLASTIC, type ModelLook, type PrintViewHandle } from "../three/api";
import { blocks } from "./spaceView";

const TIP_MS = 560;
export const MODEL = "model";

export function lookOf(vox: Vox, color: string, warn: boolean): ModelLook {
  return { color, tint: warn ? Object.fromEntries(drooping(vox).map((cell) => [cell.join(","), PLASTIC.amber])) : {} };
}

export function useTips(view: PrintViewHandle | null, start: Vox, color: string, warn: boolean, locked: boolean) {
  const [ways, setWays] = useState<Tumble[]>([]);
  /** How it lies in the picture: changes when it lands. */
  const [lies, setLies] = useState(start);
  const now = useRef({ vox: start, busy: false, next: null as Tumble | null, run: 0 });
  const landing = useRef<Promise<void>>(Promise.resolve());
  const lock = useRef(locked);
  useEffect(() => {
    lock.current = locked;
  }, [locked]);

  useEffect(() => {
    if (view && !now.current.busy) view.setModel(MODEL, blocks(now.current.vox), lookOf(now.current.vox, color, warn));
  }, [view, color, warn]);

  const go = useCallback((first: Tumble) => {
    const roll = async () => {
      const state = now.current;
      const run = state.run;
      state.busy = true;
      for (let way: Tumble | null = first; way; way = lock.current ? null : state.next) {
        state.next = null;
        const vox: Vox = tumble(state.vox, way);
        const step = way;
        state.vox = vox;
        setWays((before) => [...before, step]);
        await view?.tipModel(MODEL, way, blocks(vox), lookOf(vox, color, warn), TIP_MS);
        if (state.run !== run) return;
        flatSound.clunk();
        setLies(vox);
      }
      state.busy = false;
    };
    landing.current = roll();
  }, [view, color, warn]);

  const tip = (way: Tumble) => {
    if (locked) return;
    if (now.current.busy) now.current.next = way;
    else go(way);
  };
  const again = () => {
    if (locked) return;
    now.current = { vox: start, busy: false, next: null, run: now.current.run + 1 };
    setWays([]);
    setLies(start);
    view?.setModel(MODEL, blocks(start), lookOf(start, color, warn));
  };
  return { ways, lies, tip, again, landing };
}
