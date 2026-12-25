// fossil-map — the dig site: dunes, the string grid on its pegs, edge labels
// (level 1), landmarks, one flag, an optional walk. Never judges anything.
import { useMemo, type CSSProperties } from "react";
import { columnLetter, squareName, type Landmark, type Square } from "../../../../engine/mech/fossil-map/grid";
import { FOSSILMAP } from "../../../../strings/mech/fossil-map";
import { DigFlag, LandmarkArt } from "./DigArt";
import { DigTrail } from "./DigTrail";
import type { Route } from "./route";

export interface DigMapProps {
  size: number;
  labels: boolean;
  landmarks: Landmark[];
  flag?: Square | null;
  /** Changes with every planting so the bounce replays. */
  flagKey?: number | string;
  /** Seconds before the flag lands (after a walk). */
  flagDelay?: number;
  route?: Route;
  /** Mark the flag's square (the child chose it). */
  ring?: boolean;
  disabled?: boolean;
  /** Without it the map is a picture. */
  onSquare?: (square: Square) => void;
}

/** Sand, dunes and pebbles behind the grid (one still picture, 600 × 600). */
function Terrain() {
  return (
    <svg className="fossil-map-terrain" viewBox="0 0 600 600" preserveAspectRatio="none" aria-hidden="true">
      <rect width="600" height="600" fill="#f6d08a" />
      <path d="M0 92C110 28 210 60 300 104s200 40 300-26V0H0z" fill="#fbdfa4" />
      <path d="M0 92C110 28 210 60 300 104s200 40 300-26v34c-110 58-210 62-306 22S110 72 0 126z" fill="#e6b365" opacity="0.7" />
      <path d="M0 300c90-66 190-52 270-6s190 60 330-44v170c-130 60-250 30-330-4S90 380 0 420z" fill="#f0c274" />
      <path d="M0 300c90-66 190-52 270-6s190 60 330-44v26c-140 100-250 86-334 42S96 274 0 330z" fill="#fde7b5" opacity="0.85" />
      <path d="M0 520c120-74 230-50 330-8s180 22 270-30v118H0z" fill="#e8b768" />
      <path d="M0 520c120-74 230-50 330-8s180 22 270-30v22c-90 50-170 74-274 34S120 476 0 546z" fill="#fbdc9c" opacity="0.8" />
      <g fill="none" stroke="#d79f50" strokeWidth="5" strokeLinecap="round" opacity="0.6">
        <path d="M60 190q24-14 48 0t48 0M390 200q24-14 48 0t48 0M210 400q24-14 48 0t48 0M470 385q20-12 40 0t40 0M70 465q20-12 40 0t40 0M340 575q24-14 48 0t48 0" />
      </g>
    </svg>
  );
}

function Labels({ size, side }: { size: number; side: "letters" | "numbers" }) {
  const items = Array.from({ length: size }, (_, i) => (side === "letters" ? columnLetter(i) : String(size - i)));
  return <div className={`fossil-map-edge is-${side}`} aria-hidden="true">{items.map((item) => <span key={item}>{item}</span>)}</div>;
}

const place = (sq: Square, size: number) => ({ "--col": sq.col, "--up": size - 1 - sq.row }) as CSSProperties;

export function DigMap({ size, labels, landmarks, flag, flagKey, flagDelay, route, ring = true, disabled, onSquare }: DigMapProps) {
  const squares = useMemo(
    () => Array.from({ length: size * size }, (_, i): Square => ({ col: i % size, row: size - 1 - Math.floor(i / size) })),
    [size],
  );
  const Cell = onSquare ? "button" : "span";
  const nameOf = (sq: Square) => FOSSILMAP.square(columnLetter(sq.col), sq.row + 1, landmarks.find((mark) => mark.col === sq.col && mark.row === sq.row)?.kind);
  return (
    <div className={`fossil-map-board ${labels ? "has-labels" : ""}`} style={{ "--n": size } as CSSProperties} role="group" aria-label={FOSSILMAP.mapLabel}>
      {labels && <Labels size={size} side="numbers" />}
      <div className="fossil-map-field">
        <Terrain />
        <span className="fossil-map-cloud" aria-hidden="true" />
        <div className="fossil-map-grid">
          {squares.map((sq) => {
            const picked = flag?.col === sq.col && flag.row === sq.row;
            const className = `fossil-map-sq ${(sq.col + sq.row) % 2 ? "is-light" : ""} ${picked && ring && onSquare ? "is-picked" : ""}`;
            return onSquare
              ? <Cell key={squareName(sq)} type="button" className={className} data-testid={`fossil-map-${squareName(sq)}`} aria-label={nameOf(sq)} aria-pressed={picked && ring} disabled={disabled} onClick={() => onSquare(sq)} />
              : <Cell key={squareName(sq)} className={className} />;
          })}
        </div>
        {landmarks.map((mark) => <span key={mark.kind} className="fossil-map-at" style={place(mark, size)}><LandmarkArt kind={mark.kind} /></span>)}
        {route && <DigTrail key={`walk-${flagKey}`} route={route} size={size} />}
        {flag && <span key={`flag-${flagKey}`} className="fossil-map-at is-flag" style={place(flag, size)}><DigFlag delay={flagDelay} /></span>}
      </div>
      {labels && <Labels size={size} side="letters" />}
    </div>
  );
}
