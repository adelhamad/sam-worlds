// The plate from above: the layer's shape as empty places, the line of warm
// plastic (it glows at the nozzle and cools to its own colour) and the nozzle.
import type { CSSProperties } from "react";
import type { PathPayload } from "../../../../engine/print/types";
import { INK, type Plastic } from "../art2d/ink";
import { beadPoints, CELL, linePath as pathOf } from "./pathLine";

const RIM = 26;
/** Width of the laid line: neighbours almost touch, like the lines of a real layer. */
const BEAD = 82;
/** One square of the replayed line (ms). */
const REPLAY_STEP = 170;

interface PathBoardProps {
  payload: Pick<PathPayload, "w" | "h" | "cells">;
  line: number[];
  plastic: Plastic;
  /** Mark the squares that got no plastic. */
  showHoles?: boolean;
  /** No nozzle and nothing warm: a finished picture. */
  still?: boolean;
  /** Draw the line over and over (teach card). */
  replay?: boolean;
}

/** The brass tip seen from above, on a hot spot. */
function Nozzle() {
  return (
    <>
      <circle className="pl-path-heat" r="46" fill={INK.glow} opacity="0.35" />
      <path d="M0-35 30-17.5V17.5L0 35-30 17.5V-17.5z" fill={INK.brassDeep} transform="translate(0 5)" />
      <path d="M0-35 30-17.5V17.5L0 35-30 17.5V-17.5z" fill={INK.brass} />
      <circle r="19" fill="#ffe39a" />
      <circle r="9" fill={INK.hotDeep} />
      <circle r="4.5" fill="#fff3c9" />
    </>
  );
}

function Bead({ line, w, plastic, still }: { line: number[]; w: number; plastic: Plastic; still: boolean }) {
  const points = beadPoints(line, w);
  const [colour, deep, shine] = plastic;
  const all = pathOf(points);
  const round = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <>
      <path d={points.length > 1 ? all : `${all}h.01`} {...round} stroke={deep} strokeWidth={BEAD} transform="translate(0 7)" />
      <path d={`${pathOf(points.slice(0, 1))}h.01`} {...round} stroke={colour} strokeWidth={BEAD} />
      {points.slice(1).map((point, i) => (
        <path
          key={`${line[i]}-${line[i + 1]}`} className={still ? "" : "pl-path-warm"} d={pathOf([points[i], point])}
          {...round} stroke={colour} strokeWidth={BEAD} style={{ "--cool": colour } as CSSProperties}
        />
      ))}
      <path d={points.length > 1 ? all : `${all}h.01`} {...round} stroke={shine} strokeWidth="13" opacity="0.55" transform="translate(-14 -17)" />
    </>
  );
}

function Replay({ line, w, plastic }: { line: number[]; w: number; plastic: Plastic }) {
  const points = beadPoints(line, w);
  const ms = line.length * REPLAY_STEP + 1800;
  const drawn = Math.round(((line.length * REPLAY_STEP) / ms) * 100);
  const [colour, deep, shine] = plastic;
  const whole = pathOf(points);
  const offsetPath = `path("${whole}")`;
  const round = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round", pathLength: 100, className: "pl-path-draw" } as const;
  const pace = { "--ms": `${ms}ms`, "--easing": `linear(0 0%, 1 ${drawn}%, 1 100%)` } as CSSProperties;
  return (
    <g style={pace}>
      <path d={whole} {...round} stroke={deep} strokeWidth={BEAD} transform="translate(0 7)" />
      <path d={whole} {...round} stroke={colour} strokeWidth={BEAD} />
      <path d={whole} {...round} stroke={shine} strokeWidth="13" opacity="0.55" transform="translate(-14 -17)" />
      <g className="pl-path-rider" style={{ offsetPath }}><Nozzle /></g>
    </g>
  );
}

export function PathBoard({ payload, line, plastic, showHoles = false, still = false, replay = false }: PathBoardProps) {
  const { w, h, cells } = payload;
  const [width, height] = [w * CELL, h * CELL];
  const [x, y] = beadPoints(line, w)[line.length - 1];
  const laid = new Set(line);
  return (
    <svg className="pl-path-svg" viewBox={`${-RIM} ${-RIM} ${width + RIM * 2} ${height + RIM * 2 + 14}`} aria-hidden="true">
      <rect x={-RIM} y={-RIM + 14} width={width + RIM * 2} height={height + RIM * 2} rx="38" fill={INK.plateDeep} />
      <rect x={-RIM} y={-RIM} width={width + RIM * 2} height={height + RIM * 2} rx="38" fill={INK.plate} />
      {Array.from(cells).map((cell, i) => {
        const [cx, cy] = [(i % w) * CELL, Math.floor(i / w) * CELL];
        if (cell !== "1") return <circle key={i} cx={cx + 50} cy={cy + 50} r="5" fill={INK.plateLight} />;
        const hole = showHoles && !laid.has(i);
        return (
          <g key={i} className={hole ? "pl-path-hole" : ""}>
            <rect x={cx + 5} y={cy + 5} width="90" height="90" rx="20" fill="#141d42" />
            <rect x={cx + 5} y={cy + 11} width="90" height="84" rx="20" fill="#1e2a59" />
          </g>
        );
      })}
      {replay ? <Replay line={line} w={w} plastic={plastic} /> : (
        <>
          <Bead line={line} w={w} plastic={plastic} still={still} />
          {!still && <g className="pl-path-nozzle" style={{ transform: `translate(${x}px, ${y}px)` }}><Nozzle /></g>}
        </>
      )}
    </svg>
  );
}
