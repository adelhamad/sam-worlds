// The "Almost" sheet: the desk before and after, side by side, with the change pulsing.
import { recallChange, type RecallDesk, type SpyRecallPayload } from "../../../../engine/mech/spy-recall";
import { SPYRECALL } from "../../../../strings/mech/spy-recall";
import type { MechTeachProps } from "../contract";
import { Desk, Thing } from "./Desk";

function MiniDesk({ title, desk, pulse }: { title: string; desk: RecallDesk; pulse: number[] }) {
  return (
    <figure className="spy-recall-mini">
      <figcaption>{title}</figcaption>
      <Desk desk={desk} mini label={title}>
        {(thing, place, style) => (
          <span key={place} style={style} className={`spy-recall-place ${pulse.includes(place) ? "is-pulse" : ""}`}>
            {thing && <Thing name={thing} />}
          </span>
        )}
      </Desk>
    </figure>
  );
}

export function SpyRecallTeach({ payload }: MechTeachProps<SpyRecallPayload>) {
  const { before, after } = payload;
  const { missing, taps } = recallChange(payload);
  const gone = missing.map(({ place }) => place);
  // A new thing shows only on the desk after; swapped and missing things on both.
  const pulseBefore = [...gone, ...taps.filter((place) => before[place])];
  return (
    <div className="spy-recall-teach">
      <MiniDesk title={SPYRECALL.before} desk={before} pulse={pulseBefore} />
      <svg className="spy-recall-then" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3l9 7-9 7z" /></svg>
      <MiniDesk title={SPYRECALL.after} desk={after} pulse={[...gone, ...taps]} />
    </div>
  );
}
