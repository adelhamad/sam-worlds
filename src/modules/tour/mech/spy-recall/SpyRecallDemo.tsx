// The lesson's opening: three things, the shutter, one is gone — and it flies
// back from the tray. Loops by itself; the child may tap the missing one first.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { spySfx } from "../../../../engine/feedback/spySfx";
import type { RecallThing } from "../../../../engine/mech/spy-recall";
import { SPYRECALL } from "../../../../strings/mech/spy-recall";
import { tourSound, useTimers } from "../../exercises/shared";
import type { MechDemoProps } from "../contract";
import { Desk, Thing } from "./Desk";
import { flyIn, hop } from "./motion";
import { useShutter } from "./useShutter";

interface Round { things: RecallThing[]; gone: number; tray: RecallThing[] }

const ROUNDS: Round[] = [
  { things: ["key", "teddy", "umbrella"], gone: 1, tray: ["drum", "teddy", "fish"] },
  { things: ["clock", "apple", "spyhat"], gone: 2, tray: ["spyhat", "cup", "gem"] },
  { things: ["book", "crown", "car"], gone: 0, tray: ["ball", "shell", "book"] },
];
type Step = "look" | "gone" | "back";
const LOOK_MS = 1700;
const THINK_MS = 2600;
const CHEER_MS = 1900;

export function SpyRecallDemo({ onPlay }: MechDemoProps) {
  const [turn, setTurn] = useState(0);
  const [step, setStep] = useState<Step>("look");
  // The loop never makes a sound on its own: only the child's taps do.
  const { shut, busy, run } = useShutter(true);
  const later = useTimers();
  const root = useRef<HTMLDivElement>(null);
  const from = useRef<DOMRect | undefined>(undefined);
  const { things, gone, tray } = ROUNDS[turn % ROUNDS.length];
  const missing = things[gone];

  const bringBack = () => {
    from.current = root.current?.querySelector(`[data-tray="${missing}"] .spy-recall-thing`)?.getBoundingClientRect();
    setStep("back");
  };
  const latest = useRef(bringBack);
  useEffect(() => { latest.current = bringBack; });

  useEffect(() => {
    const wait = { look: LOOK_MS, gone: THINK_MS, back: CHEER_MS }[step];
    const next = {
      look: () => run(() => setStep("gone")),
      gone: () => latest.current(),
      back: () => run(() => { setTurn((n) => n + 1); setStep("look"); }),
    }[step];
    const id = window.setTimeout(next, wait);
    return () => window.clearTimeout(id);
  }, [step, turn, run]);

  useLayoutEffect(() => {
    if (step === "back") flyIn(root.current?.querySelector(".spy-recall-place.is-mine"), from.current, 520);
  }, [step]);

  const tapTile = (thing: RecallThing, el: Element) => {
    if (busy || step !== "gone") return;
    onPlay();
    if (thing !== missing) { hop(el); spySfx.key(); return; }
    bringBack();
    tourSound.place();
    later(() => spySfx.gem(2), 320);
  };

  return (
    <div className="spy-recall-demo" ref={root}>
      <Desk desk={things} cols={3} shut={shut} label={SPYRECALL.desk}>
        {(thing, place, style) => {
          const hole = place === gone && step === "gone";
          return (
            <span key={place} style={style} className={`spy-recall-place ${hole ? "is-open is-asking" : ""} ${place === gone && step === "back" ? "is-mine" : ""}`}>
              {thing && !hole && <Thing key={thing} name={thing} />}
            </span>
          );
        }}
      </Desk>
      <div className={`spy-recall-tray ${step === "look" ? "is-away" : ""}`}>
        {tray.map((thing) => (
          <button key={thing} type="button" className={`spy-recall-tile ${step === "back" && thing === missing ? "is-out" : ""}`} data-tray={thing}
            tabIndex={step === "look" ? -1 : 0} aria-label={SPYRECALL.names[thing]} onClick={(e) => tapTile(thing, e.currentTarget)}>
            {!(step === "back" && thing === missing) && <Thing name={thing} />}
          </button>
        ))}
      </div>
    </div>
  );
}
