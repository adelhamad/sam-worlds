// "Almost — look at this": the ruler lies right, the length is counted jump by jump.
import { useEffect, useState } from "react";
import type { FossilMeasurePayload } from "../../../../engine/mech/fossil-measure";
import { reducedMotion } from "../../exercises/shared";
import type { MechTeachProps } from "../contract";
import { solvedLine, solvedScene } from "./scene";
import { Solved } from "./Solved";

export function FossilMeasureTeach({ payload }: MechTeachProps<FossilMeasurePayload>) {
  const all = solvedScene(payload).jumps.length;
  const [shown, setShown] = useState(() => (reducedMotion() ? all : 0));
  useEffect(() => {
    if (shown >= all) return;
    const id = window.setTimeout(() => setShown(shown + 1), shown === 0 ? 450 : Math.max(170, 340 - all * 14));
    return () => window.clearTimeout(id);
  }, [shown, all]);
  return (
    <div className="fossil-measure-teach">
      <Solved payload={payload} shown={shown} />
      <strong className={`fossil-measure-sum ${shown >= all ? "is-in" : ""}`}>{solvedLine(payload)}</strong>
    </div>
  );
}
