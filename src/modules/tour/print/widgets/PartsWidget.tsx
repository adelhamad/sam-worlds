// print-parts — the printer has empty spots; drag (or tap, then tap) each part
// back in. Every part that lands wakes up, wherever it lands: only CHECK tells
// whether it is the right place. Right: the machine prints a small pawn.
import { useRef, useState } from "react";
import { partsAnswer } from "../../../../engine/print/judge";
import type { PartId, PartsPayload } from "../../../../engine/print/types";
import { FLAT } from "../../../../strings/print/flat";
import { flatSound } from "../art2d/flatSound";
import { PART_BOX, PRINTER_H, PRINTER_W, SPOT_BOX } from "../art2d/geo2d";
import { PartGhost, PartPicture } from "../art2d/PartArt";
import { Printer2D } from "../art2d/Printer2D";
import { solvedNow, useLoop } from "../art2d/useFlat";
import { useDraft, type WidgetProps } from "../../exercises/shared";
import type { PrintTeachProps } from "../teachProps";
import { usePartsDrag } from "./partsDrag";
import "../art2d/flat.css";
import "./parts.css";

const S = FLAT.parts;
type Placed = Partial<Record<PartId, PartId>>;

/** An empty spot: the part's own outline, or only the job it does. */
function EmptySpot({ spot, byJob }: { spot: PartId; byJob: boolean }) {
  if (!byJob) return <PartGhost part={spot} />;
  const [x, y, w, h] = SPOT_BOX[spot];
  const lines = S.jobLines[spot];
  return (
    <g className="pl-parts-job">
      <rect x={x} y={y} width={w} height={h} rx="12" />
      <text x={x + w / 2} y={y + h / 2 - (lines.length - 1) * 7.5 + 5}>
        {lines.map((line, i) => <tspan key={line} x={x + w / 2} dy={i ? 15 : 0}>{line}</tspan>)}
      </text>
    </g>
  );
}

function boxStyle(spot: PartId): React.CSSProperties {
  const [x, y, w, h] = SPOT_BOX[spot];
  const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(2)}%`;
  return { left: pct(x, PRINTER_W), top: pct(y, PRINTER_H), width: pct(w, PRINTER_W), height: pct(h, PRINTER_H) };
}

function helpLine(payload: PartsPayload, state: { held: PartId | null; asked: PartId | null; full: boolean; solved: boolean }): string {
  if (state.solved) return S.solved;
  if (state.held) return S.held(S.names[state.held]);
  if (state.full) return S.full;
  if (payload.byJob) return state.asked ? `${S.jobs[state.asked]}.` : S.helpJob;
  return S.help;
}

export function PartsWidget({ payload, question, disabled, onDraft }: WidgetProps<PartsPayload>) {
  const { missing, tray, byJob } = payload;
  const [placed, setPlaced] = useState<Placed>({});
  const [held, setHeld] = useState<PartId | null>(null);
  const [fresh, setFresh] = useState<PartId | null>(null);
  const [asked, setAsked] = useState<PartId | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const full = missing.every((spot) => placed[spot]);
  const draft = full ? partsAnswer(placed) : null;
  useDraft(onDraft, draft);
  const solved = solvedNow(disabled, draft, question.answer);

  const put = (part: PartId, spot: PartId) => {
    if (disabled) return;
    flatSound.clunk();
    setPlaced((now) => {
      const next = { ...now };
      for (const key of missing) if (next[key] === part) delete next[key];
      next[spot] = part;
      return next;
    });
    setHeld(null);
    setAsked(null);
    setFresh(spot);
  };
  const { start, wasDrag } = usePartsDrag(root, (part, spot) => put(part as PartId, spot as PartId), !disabled);

  const takeOut = (part: PartId) => setPlaced((now) => Object.fromEntries(Object.entries(now).filter(([, sits]) => sits !== part)) as Placed);
  const tapCard = (part: PartId) => {
    if (wasDrag() || disabled) return;
    flatSound.pop();
    takeOut(part);
    setHeld(held === part ? null : part);
  };
  const tapSpot = (spot: PartId) => {
    if (disabled) return;
    if (held) {
      put(held, spot);
      return;
    }
    flatSound.pop();
    const part = placed[spot];
    if (part) takeOut(part);
    else setAsked(spot);
  };

  const spots = Object.fromEntries(missing.map((spot) => [spot, placed[spot] ?? null]));
  const used = new Set(Object.values(placed));
  return (
    <div className={`pl pl-flat pl-parts ${held ? "is-holding" : ""} ${solved ? "is-won" : ""}`} data-testid="print-parts" ref={root}>
      <div className="pl-parts-in" style={{ "--n": tray.length, "--half": Math.ceil(tray.length / 2) } as React.CSSProperties}>
        <p className="pl-help" aria-live="polite">{helpLine(payload, { held, asked, full, solved })}</p>
        <div className="pl-parts-stage">
          <Printer2D spots={spots} fresh={fresh} run={solved ? "loop" : "still"} empty={(spot) => <EmptySpot spot={spot} byJob={byJob} />} />
          {missing.map((spot) => {
            const part = placed[spot];
            return (
              <button
                key={spot} type="button" style={boxStyle(spot)} disabled={disabled}
                className={`pl-parts-spot ${part ? "is-full" : ""} ${asked === spot ? "is-asked" : ""}`}
                data-spot={spot} data-testid={`pl-spot-${spot}`}
                aria-label={part ? S.placed(S.names[part]) : S.spot(S.jobs[spot])}
                onClick={() => tapSpot(spot)}
              />
            );
          })}
        </div>
        <div className="pl-parts-tray">
          {tray.map((part) => (
            <button
              key={part} type="button" disabled={disabled}
              className={`ttile pl-parts-card ${used.has(part) ? "is-used" : ""} ${held === part ? "is-selected" : ""}`}
              data-testid={`pl-tray-${part}`} aria-pressed={held === part}
              onPointerDown={(event) => start(event, part)} onClick={() => tapCard(part)}
            >
              <span className={`pl-parts-pic is-${part}`} style={{ aspectRatio: `${PART_BOX[part][2]} / ${PART_BOX[part][3]}` }}><PartPicture part={part} /></span>
              <span>{S.names[part]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The whole machine at work; one after the other each part says its job. */
export function PartsTeach({ payload }: PrintTeachProps<PartsPayload>) {
  const { missing } = payload;
  const at = useLoop(missing.length, 2200);
  return (
    <div className="pl-teach pl-parts-teach">
      <div className="pl-parts-teach-stage"><Printer2D lit={missing[at]} run="loop" /></div>
      <div className="pl-teach-side">
        <ul className="pl-parts-jobs">
          {missing.map((part, i) => (
            <li key={part} className={i === at ? "is-on" : ""}>
              <span className="pl-parts-mini"><PartPicture part={part} /></span>
              <span><b>{S.names[part]}</b> {S.jobs[part].toLowerCase()}</span>
            </li>
          ))}
        </ul>
        <p className="pl-teach-say">{payload.explain}</p>
      </div>
    </div>
  );
}
