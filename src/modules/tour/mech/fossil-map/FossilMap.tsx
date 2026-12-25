// fossil-map — read the dig map. Exercise (tap the square to dig, then CHECK),
// Teach (the walk drawn step by step) and Demo (plays a dig on a loop; tap any
// square and the map shows how to get there).
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { fossilSfx } from "../../../../engine/feedback/fossilSfx";
import { fossilMap, solveMap, type FossilMapPayload } from "../../../../engine/mech/fossil-map";
import { legsTo, sameSquare, squareName, type Dir, type LandmarkKind, type Leg, type Square } from "../../../../engine/mech/fossil-map/grid";
import { mulberry32 } from "../../../../engine/rng";
import { FOSSILMAP } from "../../../../strings/mech/fossil-map";
import { useDraft } from "../../exercises/shared";
import type { MechDemoProps, MechExerciseProps, MechTeachProps } from "../contract";
import { ArrowArt, CompassRose, LandmarkArt } from "./DigArt";
import { DigMap } from "./DigMap";
import { legDelay, routeOf } from "./route";
import "./fossil-map.css";

const sizeVar = (size: number) => ({ "--n": size }) as CSSProperties;

interface SignProps {
  level: number;
  from?: LandmarkKind;
  legs: Leg[];
  /** Level 1: the square's letter and number instead of steps. */
  square?: string;
  /** Light each chip up when its leg is walked. */
  timed?: boolean;
}

/** The directions as big chips: start, then one chip per leg. */
function Signs({ level, from, legs, square, timed }: SignProps) {
  const chips: { dir: Dir; big: string; word?: string }[] = square
    ? [{ dir: "e", big: square[0] }, { dir: "n", big: square.slice(1) }]
    : legs.map(({ dir, n }) => ({ dir, big: String(n), word: level > 2 ? FOSSILMAP.compass[dir] : undefined }));
  return (
    <div className="fossil-map-signs" role="group" aria-label={FOSSILMAP.directions}>
      {level > 2 && <CompassRose />}
      {from && <span className="fossil-map-chip is-start" role="img" aria-label={FOSSILMAP.start(from)}><LandmarkArt kind={from} /></span>}
      {chips.map(({ dir, big, word }, i) => (
        <span
          key={`${i}-${dir}${big}`} className={`fossil-map-chip is-leg fossil-map-leg-${i} ${timed ? "is-timed" : ""}`}
          style={{ "--d": `${legDelay(legs, i)}s` } as CSSProperties}
        >
          <b>{big}</b>
          {word ? <i>{word}</i> : <><ArrowArt dir={dir} />{!square && <span className="fossil-map-sr">{FOSSILMAP.arrows[dir]}</span>}</>}
        </span>
      ))}
    </div>
  );
}

export function FossilMapExercise({ payload, disabled, onDraft }: MechExerciseProps<FossilMapPayload>) {
  const [flag, setFlag] = useState<Square | null>(null);
  const [plants, setPlants] = useState(0);
  useDraft(onDraft, flag ? squareName(flag) : null);
  const plant = (square: Square) => {
    if (disabled) return;
    fossilSfx.scoop();
    setFlag(square);
    setPlants((n) => n + 1);
  };
  return (
    <div className={`fossil-map-ex ${payload.square ? "is-plain" : ""}`} style={sizeVar(payload.size)}>
      {!payload.square && <Signs level={payload.level} from={payload.from} legs={payload.legs ?? []} />}
      <DigMap
        size={payload.size} labels={Boolean(payload.square)} landmarks={payload.landmarks}
        flag={flag} flagKey={plants} disabled={disabled} onSquare={plant}
      />
    </div>
  );
}

export function FossilMapTeach({ payload }: MechTeachProps<FossilMapPayload>) {
  const goal = solveMap(payload);
  if (!goal) return null;
  const route = routeOf(payload, goal);
  return (
    <div className="fossil-map-teach">
      <DigMap
        size={payload.size} labels={route.labels} landmarks={payload.landmarks}
        route={route} flag={goal} flagKey="goal" flagDelay={legDelay(route.legs, route.legs.length)}
      />
      <Signs level={payload.level} from={payload.from} legs={route.legs} square={payload.square} timed />
    </div>
  );
}

const DEMO_SEED = 4;
const LINGER_MS = 2600;
const IDLE_MS = 6500;

/** The same directions, but to the square the child tapped. */
function redirect(payload: FossilMapPayload, goal: Square): FossilMapPayload {
  if (payload.square) return { ...payload, square: squareName(goal) };
  const start = payload.landmarks.find((mark) => mark.kind === payload.from) ?? goal;
  return { ...payload, legs: legsTo(start, goal) };
}

export function FossilMapDemo({ level, onPlay }: MechDemoProps) {
  const base = useMemo(() => fossilMap.build({ level, difficulty: 0, easier: true, rng: mulberry32(DEMO_SEED) }).payload, [level]);
  const [tapped, setTapped] = useState<Square | null>(null);
  const [round, setRound] = useState(0);
  const payload = useMemo(() => (tapped ? redirect(base, tapped) : base), [base, tapped]);
  const goal = solveMap(payload);
  const route = goal ? routeOf(payload, goal) : null;
  const walkMs = route ? legDelay(route.legs, route.legs.length) * 1000 : 0;

  useEffect(() => {
    const id = window.setTimeout(() => {
      setTapped(null);
      setRound((n) => n + 1);
    }, walkMs + (tapped ? IDLE_MS : LINGER_MS));
    return () => window.clearTimeout(id);
  }, [round, tapped, walkMs]);

  if (!goal || !route) return null;
  const tap = (square: Square) => {
    if (base.landmarks.some((mark) => sameSquare(mark, square))) return;
    fossilSfx.scoop();
    setTapped(square);
    setRound((n) => n + 1);
    onPlay();
  };
  return (
    <div className="fossil-map-demo" style={sizeVar(base.size)}>
      <Signs key={round} level={level} from={base.from} legs={route.legs} square={payload.square} timed />
      <DigMap
        size={base.size} labels={route.labels} landmarks={base.landmarks} route={route}
        flag={goal} flagKey={round} flagDelay={tapped ? 0 : walkMs / 1000} ring={tapped !== null} onSquare={tap}
      />
      <p className={`fossil-map-try ${tapped ? "is-done" : ""}`}>{FOSSILMAP.tryIt}</p>
    </div>
  );
}
