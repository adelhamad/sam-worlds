// fossil-tracks widget: read the trail in the mud, stamp the prints that belong
// next. Teach walks the solved trail; Demo is a little dinosaur out for a stroll.
import { useEffect, useState, type CSSProperties } from "react";
import "./fossil-tracks.css";
import { fossilSfx } from "../../../../engine/feedback/fossilSfx";
import { askedAnimal, askedCount, tracksAnswer, type FossilTracksPayload } from "../../../../engine/mech/fossil-tracks/trail";
import { FOSSILTRACKS } from "../../../../strings/mech/fossil-tracks";
import { tourSound, useDraft } from "../../exercises/shared";
import type { MechExerciseProps } from "../contract";
import { FootIcon } from "./Footprint";
import { groovesOf, placedPrints, trailPrints } from "./prints";
import { TracksBoard } from "./TracksBoard";

export { FossilTracksDemo } from "./TracksDemo";
export { FossilTracksTeach } from "./TracksTeach";

const S = FOSSILTRACKS;
const BEAT_MS = 380;

/** "Watch the trail again": the prints glow one after another, with their steps. */
function useWalkThrough(steps: number): [number | null, () => void] {
  const [lit, setLit] = useState<number | null>(null);
  useEffect(() => {
    if (lit === null) return;
    fossilSfx.stomp(lit);
    const id = window.setTimeout(() => setLit(lit + 1 < steps ? lit + 1 : null), BEAT_MS);
    return () => window.clearTimeout(id);
  }, [lit, steps]);
  return [lit, () => setLit(0)];
}

export function FossilTracksExercise({ payload, disabled, onDraft }: MechExerciseProps<FossilTracksPayload>) {
  const { size, animals, level } = payload;
  const need = askedCount(payload);
  const animal = askedAnimal(payload);
  const [placed, setPlaced] = useState<number[]>([]);
  const [stomps, setStomps] = useState(0);
  const [lit, replay] = useWalkThrough(Math.max(...animals.map(({ trail }) => trail.length)));
  useDraft(onDraft, placed.length === need ? tracksAnswer(payload, placed) : null);

  const shown = animals.flatMap((one) => trailPrints(one, size));
  const taken = new Set(shown.map((print) => print.sq));

  const tap = (sq: number) => {
    if (disabled) return;
    const at = placed.indexOf(sq);
    if (at >= 0) {
      tourSound.pop();
      setPlaced(placed.slice(0, at));
    } else if (taken.has(sq)) {
      tourSound.nudge();
    } else {
      // when every print is used, the last one moves here
      const kept = placed.slice(0, need - 1);
      fossilSfx.stomp(animal.trail.length + kept.length);
      setPlaced([...kept, sq]);
      setStomps((n) => n + 1);
    }
  };

  return (
    <div className="fossil-tracks-ex" data-testid="fossil-tracks" style={{ "--n": size } as CSSProperties}>
      <div className="fossil-tracks-bar">
        <div className="fossil-tracks-tray" role="status" aria-label={S.toPlace(need - placed.length)}>
          {Array.from({ length: need }, (_, i) => (
            <span key={i} className={i < placed.length ? "is-used" : ""}><FootIcon foot={payload.ask} /></span>
          ))}
        </div>
        <button type="button" className="fossil-tracks-watch" onClick={replay} disabled={disabled || lit !== null} aria-label={S.againLabel} data-testid="fossil-tracks-watch">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.2-5.1" /><path d="M19.5 3v5h-5" /></svg>
          {S.again}
        </button>
      </div>
      <TracksBoard
        size={size} lit={lit} shake={stomps} disabled={disabled} onSquare={tap} className="is-play"
        prints={[...shown, ...placedPrints(payload, placed)]}
        grooves={level < 4 ? groovesOf(animal.trail) : []}
      />
    </div>
  );
}
