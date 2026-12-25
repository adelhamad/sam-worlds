// Drawings of the side view: the plate, printed blocks with their layer lines,
// lattice posts, the sweeping nozzle, and the little slope of the 45° rule.
import type { CSSProperties, ReactNode } from "react";
import type { SupportPayload } from "../../../../engine/print/types";
import { FLAT } from "../../../../strings/print/flat";
import { INK, PLASTICS, type Plastic } from "../art2d/ink";
import { CELL, cornerOf, HEAD_ROOM, PLATE, roomUnder, rowOf, SIDE } from "./supportGeo";

/** The frame every layer of the drawing shares; `bare` leaves out the plate. */
export function SupportStage({ payload, bare = false, className = "", children }: { payload: SupportPayload; bare?: boolean; className?: string; children?: ReactNode }) {
  const [width, height] = [payload.w * CELL, payload.h * CELL];
  return (
    <svg className={`pl-support-svg ${className}`} viewBox={`${-SIDE} ${-HEAD_ROOM} ${width + SIDE * 2} ${height + HEAD_ROOM + PLATE}`} aria-hidden="true">
      {!bare && (
        <>
          {Array.from({ length: payload.w * payload.h }, (_, i) => (
            <circle key={i} cx={(i % payload.w) * CELL + 50} cy={Math.floor(i / payload.w) * CELL + 50} r="4" fill="#2a3b6d" />
          ))}
          <rect x={8} y={height + 26} width={width - 16} height="12" rx="6" fill={INK.hot} />
          <rect x={-SIDE} y={height} width={width + SIDE * 2} height="32" rx="14" fill={INK.metalDeep} />
          <rect x={-SIDE} y={height} width={width + SIDE * 2} height="21" rx="10" fill={INK.metal} />
        </>
      )}
      {children}
    </svg>
  );
}

/** Loose strands that hang from a block nothing holds. */
function Noodles() {
  return (
    <g className="pl-support-noodles" fill="none" strokeWidth="9" strokeLinecap="round">
      <path d="M20 90c-6 24 12 26 4 48" />
      <path d="M48 92c10 20-10 34 2 62 4 10 16 4 12-6" />
      <path d="M78 90c8 18-8 24 0 42" />
    </g>
  );
}

function Block({ plastic, marked, warn }: { plastic: Plastic; marked: boolean; warn: boolean }) {
  const [colour, deep, shine] = warn ? ["#ffb454", "#c47a1e", "#ffe0ad"] : plastic;
  return (
    <>
      <rect x="3" y="3" width="94" height="96" rx="17" fill={deep} />
      <rect x="3" y="3" width="94" height="86" rx="17" fill={colour} />
      <path d="M12 32h76M12 51h76M12 70h76" stroke={deep} strokeWidth="3.5" opacity="0.5" strokeLinecap="round" />
      <path d="M20 16h40" stroke={shine} strokeWidth="8" strokeLinecap="round" />
      {marked && <rect className="pl-support-ring" x="3" y="3" width="94" height="96" rx="17" fill="none" strokeWidth="9" />}
    </>
  );
}

interface BlocksProps {
  payload: SupportPayload;
  plastic: Plastic;
  marks: number[];
  /** Marked blocks sag like warm plastic. */
  sagging?: boolean;
  /** Marked blocks are amber (teach) instead of ringed (chosen). */
  warn?: boolean;
  happy?: boolean;
}

export function SupportBlocks({ payload, plastic, marks, sagging = false, warn = false, happy = false }: BlocksProps) {
  return (
    <g className={happy ? "pl-support-happy" : ""}>
      {Array.from(payload.cells).map((cell, i) => {
        if (cell !== "1") return null;
        const [x, y] = cornerOf(payload, i);
        const marked = marks.includes(i);
        const sag = marked && sagging;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <g className={`pl-support-block ${marked && !warn ? "is-marked" : ""} ${sag ? "is-sagging" : ""}`}>
              {sag && <Noodles />}
              <Block plastic={plastic} marked={marked && !warn} warn={marked && warn} />
            </g>
          </g>
        );
      })}
    </g>
  );
}

/** One post: two thin legs with a zigzag, `rows` blocks tall, hanging from y = 0. */
function Post({ rows }: { rows: number }) {
  const tall = rows * CELL;
  const steps = rows * 3;
  const zigzag = Array.from({ length: steps + 1 }, (_, i) => `${i % 2 ? 72 : 28} ${(tall * i) / steps}`).join("L");
  return (
    <>
      <path d={`M${zigzag}`} fill="none" stroke={INK.postDeep} strokeWidth="7" strokeLinejoin="round" />
      <path d={`M28 4V${tall - 4}M72 4V${tall - 4}`} stroke={INK.post} strokeWidth="11" strokeLinecap="round" />
      <path d={`M18 5h64M14 ${tall - 5}h72`} stroke={INK.post} strokeWidth="10" strokeLinecap="round" />
    </>
  );
}

export function SupportPosts({ payload, marks }: { payload: SupportPayload; marks: number[] }) {
  return (
    <>
      {marks.map((cell, i) => {
        const rows = roomUnder(payload, cell);
        if (!rows) return null;
        const [x, y] = cornerOf(payload, cell);
        return (
          <g key={cell} transform={`translate(${x} ${y + CELL})`}>
            <g className="pl-support-post" style={{ "--nth": i, "--lean": i % 2 ? "14deg" : "-14deg" } as CSSProperties}><Post rows={rows} /></g>
          </g>
        );
      })}
    </>
  );
}

/** Climbs row by row, sweeping from side to side (payoff). */
export function SupportNozzle({ payload }: { payload: SupportPayload }) {
  const used = Array.from(payload.cells).reduce((top, cell, i) => (cell === "1" ? Math.max(top, rowOf(payload, i)) : top), 0);
  return (
    <g className="pl-support-climb" style={{ "--rise": `${payload.h * CELL}px`, "--rows": payload.h * 4, "--top": used } as CSSProperties}>
      <g className="pl-support-sweep" style={{ "--sweep": `${payload.w * CELL}px` } as CSSProperties}>
        <path d="M-20-34h40l-8 20-8 14h-8l-8-14z" fill={INK.brass} />
        <rect x="-34" y="-74" width="68" height="44" rx="12" fill={INK.metal} />
        <rect x="-26" y="-40" width="52" height="14" rx="5" fill={INK.hot} />
      </g>
    </g>
  );
}

/** Blocks that climb one step sideways at a time: each still sits on the one below. */
export function SlopeCard() {
  const plastic = PLASTICS[1];
  return (
    <div className="pl-support-rule">
      <svg viewBox="-6 -8 336 262" aria-hidden="true">
        {[[0, 150], [80, 75], [160, 0]].map(([x, y], i) => (
          <g key={x} className="pl-support-step" style={{ "--nth": i } as CSSProperties}>
            <g transform={`translate(${x} ${y}) scale(0.8)`}><Block plastic={plastic} marked={false} warn={false} /></g>
          </g>
        ))}
        <rect x="-6" y="230" width="280" height="18" rx="9" fill={INK.metal} />
        <path d="M262 46l22 22 40-46" fill="none" stroke="#7bdc4a" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>{FLAT.support.slope}</span>
    </div>
  );
}
