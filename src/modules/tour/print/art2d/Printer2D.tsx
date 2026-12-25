// A friendly drawing of an open-frame printer that is true to a real one: the
// head slides along a rail, the plate rides an upright screw and goes DOWN as
// the print grows, the spool feeds the head through a tube. Used by the parts
// puzzle; any screen may use it as a picture (`run="loop"` keeps it printing).
import { useId, useRef, type ReactNode } from "react";
import type { PartId } from "../../../../engine/print/types";
import { HEAD_X, NOZZLE_TIP, PART_BOX, PRINTER_H, PRINTER_W, SPOT_BOX } from "./geo2d";
import { INK, PLASTICS } from "./ink";
import { PartArt } from "./PartArt";
import { pawnPath } from "./pawn2d";
import { usePrinterRun, type PrinterRun } from "./usePrinterRun";
import "./printer2d.css";

/** Back to front. */
const ORDER: PartId[] = ["screw", "rail", "bed", "screen", "spool", "nozzle", "fan", "tube"];

export interface Printer2DProps {
  /** What sits in each spot: nothing said = its own part, null = empty. */
  spots?: Partial<Record<PartId, PartId | null>>;
  /** What to draw in an empty spot. */
  empty?: (spot: PartId) => ReactNode;
  /** Parts that glow (teach cards). */
  lit?: PartId | null;
  /** Fan turns, spool rolls, screen lights. */
  awake?: boolean;
  /** Spots whose part has just arrived: it snaps in. */
  fresh?: PartId | null;
  run?: PrinterRun;
  className?: string;
}

/** A part that landed in another part's spot sits there, sized to fit. */
function seat(part: PartId, spot: PartId): string | undefined {
  if (part === spot) return undefined;
  const [x, y, w, h] = PART_BOX[part];
  const [sx, sy, sw, sh] = SPOT_BOX[spot];
  const size = Math.min(1.1, sw / w, sh / h);
  return `translate(${sx + sw / 2} ${sy + sh / 2}) scale(${size.toFixed(3)}) translate(${-(x + w / 2)} ${-(y + h / 2)})`;
}

function Frame() {
  return (
    <>
      <ellipse cx="170" cy="345" rx="170" ry="8" fill="rgba(2, 6, 18, 0.45)" />
      <rect x="52" y="64" width="236" height="236" fill="#142148" />
      <path d="M61 76h30L61 116zM279 76h-30l30 40z" fill={INK.frameDeep} />
      <path d="M290 150h60" stroke={INK.frameDeep} strokeWidth="14" strokeLinecap="round" />
      <rect x="261" y="70" width="8" height="228" fill={INK.metalDeep} />
      <rect x="44" y="58" width="17" height="246" rx="5" fill={INK.frame} />
      <rect x="279" y="58" width="17" height="246" rx="5" fill={INK.frame} />
      <rect x="40" y="56" width="260" height="20" rx="8" fill={INK.frameDeep} />
      <rect x="40" y="54" width="260" height="17" rx="8" fill={INK.frameLight} />
      <rect x="30" y="294" width="280" height="50" rx="14" fill={INK.frameDeep} />
      <rect x="30" y="291" width="280" height="46" rx="14" fill={INK.frame} />
      <circle cx="54" cy="314" r="5" fill={INK.frameDeep} />
      <circle cx="286" cy="314" r="5" fill={INK.frameDeep} />
    </>
  );
}

export function Printer2D({ spots = {}, empty, lit = null, awake = true, fresh = null, run = "still", className = "" }: Printer2DProps) {
  const root = useRef<SVGSVGElement>(null);
  const clip = `pp-${useId().replace(/[^a-z0-9]/gi, "")}`;
  usePrinterRun(root, run);
  const [plastic, deep, shine] = PLASTICS[0];

  const inSpot = (spot: PartId) => {
    const part = spots[spot] === undefined ? spot : spots[spot];
    if (!part) return empty?.(spot) ?? null;
    return (
      <g className={`pp-part ${awake ? "is-awake" : ""} ${lit === spot ? "is-lit" : ""} ${fresh === spot ? "is-fresh" : ""}`}>
        <g transform={seat(part, spot)}><PartArt part={part} /></g>
      </g>
    );
  };
  const wrap = (spot: PartId) => {
    const rides = spot === "nozzle" || spot === "fan" ? "head" : spot;
    return <g key={spot} data-ride={rides}>{inSpot(spot)}</g>;
  };

  return (
    <svg ref={root} className={`pp ${run === "still" ? "" : "is-running"} ${className}`} viewBox={`0 0 ${PRINTER_W} ${PRINTER_H}`} aria-hidden="true">
      <defs><clipPath id={clip}><rect x="0" y={NOZZLE_TIP} width={PRINTER_W} height="200" /></clipPath></defs>
      <Frame />
      {ORDER.slice(0, 3).map(wrap)}
      {run !== "still" && (
        <g clipPath={`url(#${clip})`}>
          <g data-ride="bed">
            <path d={pawnPath(HEAD_X, 250)} fill={plastic} stroke={deep} strokeWidth="2" strokeLinejoin="round" />
            <path d="M163 194a9 9 0 0 1 5-6M155 236c3-4 6-8 7-14" fill="none" stroke={shine} strokeWidth="3.5" strokeLinecap="round" />
          </g>
        </g>
      )}
      {ORDER.slice(3).map(wrap)}
    </svg>
  );
}
