// "Watch it print": the design grows in the printer, much faster than a real
// one, with the honest numbers beside it; afterwards he can slide through the
// layers and look inside.
import { useEffect, useMemo, useRef, useState } from "react";
import type { StudioColor } from "../../../../engine/print/design";
import { LAYER_MM, roundGuess, type DesignReport } from "../../../../engine/print/designCheck";
import { sfx, unlockAudio } from "../../../../engine/feedback/audio";
import { tourSfx } from "../../../../engine/feedback/tourSfx";
import type { Solid } from "../../../../engine/print/types";
import { STUDIO } from "../../../../strings/print/studio";
import { Icon } from "../../../../ui/icons/Icon";
import { PLASTIC, printerRoom, type PrintViewHandle, type ViewOptions } from "../three/api";
import { PrintCanvas } from "../three/PrintCanvas";
import { Rule } from "./controls";

const S = STUDIO.print;
const FILM_MS = 11_000;

/** One thing on the plate; a toy may have two, side by side. */
export interface Printed { id: string; solids: Solid[]; color: StudioColor; at: [number, number, number] }

interface PrintProps {
  /** Must stay the same object while the design does. */
  parts: Printed[];
  report: DesignReport;
  /** Side to side, all together, mm. */
  wide: number;
}

export function PrintStation({ parts, report, wide }: PrintProps) {
  const { tall } = report;
  const guess = roundGuess(report);
  const { layers } = report;
  const options = useMemo((): ViewOptions => ({ set: "printer", frame: Math.max(62, (tall + 6) / printerRoom(1), (wide + 6) / 0.92) }), [tall, wide]);
  const [view, setView] = useState<PrintViewHandle | null>(null);
  const [phase, setPhase] = useState<"ready" | "printing" | "done">("ready");
  const [layer, setLayer] = useState(0);
  const [film, setFilm] = useState(0);
  const shown = phase === "printing" ? film : layer;
  const run = useRef(0);

  useEffect(() => {
    if (!view) return;
    parts.forEach(({ id, solids, color, at }) => view.setModel(id, solids, { color: PLASTIC[color], at }));
    view.setCut(0);
  }, [view, parts]);

  useEffect(() => () => { run.current = -1; }, []);

  // The counter runs along with the film.
  useEffect(() => {
    if (phase !== "printing") return undefined;
    let frame = 0;
    const from = performance.now();
    const step = (now: number) => {
      setFilm(Math.min(layers - 1, Math.floor(((now - from) / FILM_MS) * layers)));
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [phase, layers]);

  const start = async () => {
    if (!view || phase === "printing") return;
    unlockAudio();
    tourSfx.run();
    const mine = (run.current += 1);
    setPhase("printing");
    setFilm(0);
    view.setHeat(1);
    view.setCut(0);
    await view.printTo(tall, FILM_MS);
    if (run.current !== mine) return;
    view.setCut(null);
    setLayer(layers);
    setPhase("done");
    sfx.stageComplete();
    await view.setNozzle(null, 900);
    if (run.current === mine) view.celebrate();
  };

  const look = (next: number) => {
    setLayer(next);
    view?.setCut(next >= layers ? null : next * LAYER_MM);
  };

  return (
    <>
      <div className="pl-st-stage is-printer">
        <PrintCanvas options={options} label={S.view} onReady={setView} testId="studio-printer" />
        <p className="pl-st-badge" data-testid="layer-count">{S.layer(shown, layers)}</p>
      </div>
      <section className="pl-st-panel is-print" data-phase={phase}>
        <div className="pl-st-facts">
          <span><Icon name="layers" size={26} />{S.layers(layers)}</span>
          <span><Icon name="clock" size={26} />{S.time(guess.minutes)}</span>
          <span><Icon name="spool" size={26} />{S.grams(guess.grams)}</span>
        </div>
        <p className="pl-st-help">{phase === "done" ? S.inside : S.guess}</p>
        <div className="pl-st-control">
          {phase === "done" ? (
            <Rule label={S.slider} range={{ min: 1, max: layers, step: 1 }} marks={false} value={layer} say={(at) => S.layer(at, layers)} onChange={look} testId="rule-layer" />
          ) : (
            <div className="pl-st-progress" aria-hidden="true"><span style={{ transform: `scaleX(${shown / layers})` }} /></div>
          )}
        </div>
        <button type="button" className={`tbtn ${phase === "done" ? "" : "tbtn-go"}`} disabled={!view || phase === "printing"} onClick={() => void start()} data-testid="print-start">
          <Icon name="printer" size={26} />{phase === "done" ? S.again : S.start}
        </button>
      </section>
    </>
  );
}
