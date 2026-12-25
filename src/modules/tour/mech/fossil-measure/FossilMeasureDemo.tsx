// The opening demo: the ruler slides to the start of the find and the length lights up line
// by line; then the next find. The child can drag the ruler (or tap when it is stuck).
import { useEffect, useMemo, useState } from "react";
import { fossilSfx } from "../../../../engine/feedback/fossilSfx";
import { fossilMeasure } from "../../../../engine/mech/fossil-measure";
import { mulberry32 } from "../../../../engine/rng";
import { reducedMotion } from "../../exercises/shared";
import type { MechDemoProps } from "../contract";
import { solvedLine, solvedScene } from "./scene";
import { Solved } from "./Solved";
import { useRuler } from "./useRuler";
import "./fossil-measure.css";

const AWAY = 3.2;

function Round({ level, seed, onPlay, onNext }: { level: number; seed: number; onPlay: () => void; onNext: () => void }) {
  const payload = useMemo(() => fossilMeasure.build({ level, difficulty: 0.35, easier: true, rng: mulberry32(seed) }).payload, [level, seed]);
  const all = solvedScene(payload).jumps.length;
  const calm = reducedMotion();
  const { stuck } = payload.ruler;
  const [shown, setShown] = useState(calm ? all : 0);
  const [byChild, setByChild] = useState(false);
  const ruler = useRuler({
    start: stuck || calm ? 0 : AWAY, stops: [0], span: payload.span, disabled: stuck,
    onMove: (at) => {
      if (at === 0) onPlay();
      else setShown(0);
    },
  });
  const { at, dragging, moveTo } = ruler;

  useEffect(() => {
    if (calm || dragging) return;
    const wait = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms);
      return () => window.clearTimeout(id);
    };
    const countOn = () => {
      if (byChild) fossilSfx.notch();
      setShown(shown + 1);
    };
    if (at !== 0) return wait(() => moveTo(0), byChild ? 3500 : 1100);
    if (shown < all) return wait(countOn, shown === 0 ? 700 : 300);
    return wait(onNext, 2400);
    // moveTo and onNext are new on every render; the phase is what matters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, dragging, shown, all, byChild, calm]);

  const { onPointerDown, ...drag } = ruler.handlers;
  const mat = {
    className: "is-drag", ...drag,
    onPointerDown: (event: Parameters<typeof onPointerDown>[0]) => {
      setByChild(true);
      if (!stuck) { onPointerDown(event); return; }
      fossilSfx.notch();
      onPlay();
      setShown((n) => Math.min(all, n + 1));
    },
  };
  return (
    <>
      <Solved payload={payload} shown={at === 0 ? shown : 0} shift={at} dragging={dragging} mat={mat} />
      <strong className={`fossil-measure-sum ${shown >= all && at === 0 ? "is-in" : ""}`}>{solvedLine(payload)}</strong>
    </>
  );
}

export function FossilMeasureDemo({ level, onPlay }: MechDemoProps) {
  const [round, setRound] = useState(0);
  return (
    <div className="fossil-measure-teach is-demo">
      <Round key={round} level={level} seed={11 + (round % 9)} onPlay={onPlay} onNext={() => setRound(round + 1)} />
    </div>
  );
}
