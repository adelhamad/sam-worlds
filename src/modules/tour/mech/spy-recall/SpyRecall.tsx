// spy-recall — Kim's game. Study the desk for as long as you like, "I remember!",
// a shutter closes and opens on a changed desk: put the missing things back
// (drag, or tap-tap) and tap the places that changed. "Look again" is always free.
import { useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { spySfx } from "../../../../engine/feedback/spySfx";
import { recallAnswer, type Placed, type RecallThing, type SpyRecallPayload } from "../../../../engine/mech/spy-recall";
import { SPYRECALL } from "../../../../strings/mech/spy-recall";
import { Icon } from "../../../../ui/icons/Icon";
import { tourSound, useDraft } from "../../exercises/shared";
import type { MechExerciseProps } from "../contract";
import { Desk, Thing } from "./Desk";
import { flyIn, hop } from "./motion";
import { useDeskDrag } from "./useDeskDrag";
import { useShutter } from "./useShutter";

export { SpyRecallDemo } from "./SpyRecallDemo";
export { SpyRecallTeach } from "./SpyRecallTeach";

/** The first half of a tap-tap: a thing from the tray, or an empty place. */
type Armed = { thing: RecallThing } | { place: number } | null;

const has = (armed: Armed, thing: RecallThing) => armed !== null && "thing" in armed && armed.thing === thing;
const at = (armed: Armed, place: number) => armed !== null && "place" in armed && armed.place === place;

/** The child's repair of the changed desk. */
function useRepair({ put, tap }: SpyRecallPayload, grid: RefObject<HTMLDivElement | null>) {
  const [placed, setPlaced] = useState<Placed[]>([]);
  const [tapped, setTapped] = useState<number[]>([]);
  const [armed, setArmed] = useState<Armed>(null);
  const landing = useRef<{ thing: RecallThing; from: DOMRect } | null>(null);
  useLayoutEffect(() => {
    const job = landing.current;
    landing.current = null;
    const spot = job && placed.find((p) => p.thing === job.thing);
    if (job && spot) flyIn(grid.current?.querySelector(`[data-place="${spot.place}"]`), job.from);
  }, [placed, grid]);
  return {
    placed, tapped, armed, setArmed,
    done: placed.length === put && tapped.length === tap,
    /** Lay a thing on a place; with no room left the oldest one goes home. */
    lay(thing: RecallThing, place: number, from: DOMRect | undefined) {
      landing.current = from ? { thing, from } : null;
      setPlaced((old) => [...old.filter((p) => p.place !== place && p.thing !== thing), { place, thing }].slice(-put));
      setArmed(null);
      tourSound.place();
    },
    takeBack(thing: RecallThing) {
      setPlaced((old) => old.filter((p) => p.thing !== thing));
      setArmed(null);
      spySfx.undo();
    },
    mark(place: number) {
      if (tapped.includes(place)) spySfx.undo(); else spySfx.key(tapped.length);
      setTapped((old) => (old.includes(place) ? old.filter((p) => p !== place) : [...old, place].slice(-tap)));
    },
  };
}

const artRect = (holder: Element | null | undefined) => holder?.querySelector(".spy-recall-thing")?.getBoundingClientRect();

export function SpyRecallExercise({ payload, disabled, onDraft }: MechExerciseProps<SpyRecallPayload>) {
  const { before, after, tray, tap, level } = payload;
  const [view, setView] = useState<"before" | "after">("before");
  const [named, setNamed] = useState<RecallThing | null>(null);
  const shutter = useShutter();
  const root = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const repair = useRepair(payload, grid);
  const { placed, tapped, armed } = repair;
  const fixing = view === "after";
  const locked = disabled || shutter.busy;

  useDraft(onDraft, fixing && repair.done ? recallAnswer(placed, tapped) : null);

  const drag = useDeskDrag(grid, {
    onLift: () => { repair.setArmed(null); tourSound.pop(); },
    onDrop: (thing, place, from) => {
      if (place === null) repair.takeBack(thing); else repair.lay(thing, place, from);
    },
  });

  const turn = (next: "before" | "after") => {
    if (locked) return;
    repair.setArmed(null);
    shutter.run(() => { setView(next); setNamed(null); });
  };

  const tileOf = (thing: RecallThing) => root.current?.querySelector(`[data-tray="${thing}"]`);

  const tapThing = (thing: RecallThing) => {
    if (locked || drag.wasDrag()) return;
    if (placed.some((p) => p.thing === thing)) { repair.takeBack(thing); return; }
    if (armed && "place" in armed) { repair.lay(thing, armed.place, artRect(tileOf(thing))); return; }
    hop(tileOf(thing));
    spySfx.key();
    repair.setArmed(has(armed, thing) ? null : { thing });
  };

  const tapEmpty = (place: number) => {
    if (armed && "thing" in armed) { repair.lay(armed.thing, place, artRect(tileOf(armed.thing))); return; }
    if (tray.length === 0) return;
    spySfx.key();
    repair.setArmed(at(armed, place) ? null : { place });
  };

  const tapPlace = (place: number, fixed: RecallThing | null, mine: RecallThing | undefined, el: Element) => {
    if (locked || drag.wasDrag()) return;
    if (!fixed) {
      if (mine && !(armed && "thing" in armed)) repair.takeBack(mine);
      else if (fixing) tapEmpty(place);
      return;
    }
    hop(el);
    if (fixing && tap > 0) { repair.mark(place); return; }
    spySfx.key();
    if (!fixing) setNamed(fixed);
  };

  const placeOf = (fixed: RecallThing | null, place: number, style: CSSProperties) => {
    const mine = fixing ? placed.find((p) => p.place === place)?.thing : undefined;
    const thing = fixed ?? mine;
    const marked = fixing && tapped.includes(place);
    const open = fixing && !fixed;
    const state = [marked && "is-marked", mine && "is-mine", open && !mine && "is-open", at(armed, place) && "is-armed"].filter(Boolean).join(" ");
    return (
      <button
        key={place} type="button" style={style} className={`spy-recall-place ${state}`} disabled={disabled}
        data-testid={`spy-recall-place-${place}`} data-place={place} data-open={open && tray.length > 0 ? "" : undefined}
        aria-label={SPYRECALL.place(place + 1, thing ? SPYRECALL.names[thing] : SPYRECALL.empty)} aria-pressed={fixing && tap > 0 && fixed ? marked : undefined}
        onPointerDown={(e) => { if (mine && !locked) drag.start(e, mine); }}
        onClick={(e) => tapPlace(place, fixed, mine, e.currentTarget)}
      >
        {thing && <Thing key={thing} name={thing} />}
        {marked && <span className="spy-recall-focus" aria-hidden="true" />}
      </button>
    );
  };

  return (
    <div ref={root} data-view={view} className={`spy-recall-play ${shutter.busy ? "is-busy" : ""} ${armed ? "has-armed" : ""}`}>
      <Desk gridRef={grid} desk={fixing ? after : before} shut={shutter.shut} label={SPYRECALL.desk}>{placeOf}</Desk>
      <div className="spy-recall-side">
        {fixing ? (
          <>
            <div className="spy-recall-bar">
              <p className="spy-recall-say">{SPYRECALL.task[level - 1]}</p>
              <button type="button" className="tbtn spy-recall-again" disabled={disabled} onClick={() => turn("before")} data-testid="spy-recall-again">
                <Icon name="eye" size={26} />{SPYRECALL.again}
              </button>
            </div>
            {tray.length > 0 && (
              <div className="spy-recall-tray" role="group" aria-label={SPYRECALL.tray}>
                {tray.map((thing) => {
                  const out = placed.some((p) => p.thing === thing);
                  const name = SPYRECALL.names[thing];
                  return (
                    <button
                      key={thing} type="button" disabled={disabled} data-tray={thing} data-testid={`spy-recall-tray-${thing}`}
                      className={`spy-recall-tile ${out ? "is-out" : ""} ${has(armed, thing) ? "is-armed" : ""}`}
                      aria-label={out ? SPYRECALL.taken(name) : name} aria-pressed={has(armed, thing)}
                      onPointerDown={(e) => { if (!out && !locked) drag.start(e, thing); }} onClick={() => tapThing(thing)}
                    >
                      {!out && <Thing name={thing} />}
                    </button>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <>
            <p className={`spy-recall-say ${named ? "is-name" : ""}`} key={named ?? "look"}>{named ? SPYRECALL.names[named] : SPYRECALL.look}</p>
            <button type="button" className="tbtn tbtn-go spy-recall-ready" disabled={disabled} onClick={() => turn("after")} data-testid="spy-recall-ready">
              <Icon name="eye" size={30} />{SPYRECALL.ready}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
