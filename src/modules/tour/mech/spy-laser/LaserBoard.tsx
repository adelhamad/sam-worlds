// The laser lab: floor and pieces, the mirrors on top as real buttons, and the
// flying light above everything. It shows; it never decides anything.
import type { CSSProperties } from "react";
import { centre, trace, DX, DY, type Beam, type Dir, type LaserLayout, type Slant } from "../../../../engine/mech/spy-laser/optics";
import { SPYLASER } from "../../../../strings/mech/spy-laser";
import { Crate, Floor, Gem, GemBurst, LaserDefs, LaserGun, MirrorBase, MirrorGlass, Puff, Sparks, Splitter, TurnArrows } from "./laserArt";

/** Room around the floor for the frame and the laser, in units (a cell is 100). */
const PAD = 48;
/** Round mirror buttons, bigger than a cell (mirrors never stand side by side): 48 px on the smallest board. */
const hitOf = (size: number, full: number) => (size <= 3 ? 190 : Math.max(144, Math.ceil(full * 0.232)));

const spot = (cell: number, size: number) => {
  const { x, y } = centre(cell, size);
  return { x: x * 100, y: y * 100 };
};

/** The straight way to the first thing the light meets, as dots. */
function Dots({ lab }: { lab: LaserLayout }) {
  const { x, y, dir, len } = trace(lab, lab.mirrors.map((mirror) => mirror.slant)).lines[0];
  const dots = Array.from({ length: Math.max(0, Math.floor((len * 100 - 60) / 24)) }, (_, i) => 34 + i * 24);
  return <g>{dots.map((d) => <circle key={d} cx={x * 100 + DX[dir] * d} cy={y * 100 + DY[dir] * d} r="5.5" fill="#ff9db5" opacity="0.7" />)}</g>;
}

function BeamLayer({ beam, lab, pace }: { beam: Beam; lab: LaserLayout; pace: number }) {
  const ms = (cells: number) => Math.round(cells * pace);
  return (
    <g>
      {beam.lines.map((line, i) => {
        const len = line.len * 100;
        const time: CSSProperties = { animationDelay: `${ms(line.at)}ms`, animationDuration: `${ms(line.len)}ms` };
        return (
          <g key={i} transform={`translate(${line.x * 100} ${line.y * 100}) rotate(${line.dir * 90 - 90})`}>
            <g className="spy-laser-line" style={time}>
              <rect className="spy-laser-halo" y="-26" width={len} height="52" fill="url(#spy-laser-halo)" />
              <rect y="-8" width={len} height="16" fill="#ff5a86" />
              <rect y="-3.5" width={len} height="7" fill="#fff" />
            </g>
            <g className="spy-laser-tip" style={{ ...time, "--len": `${len}px` } as CSSProperties}><circle r="30" fill="url(#spy-laser-flare)" /></g>
          </g>
        );
      })}
      {beam.bounces.map((hit, i) => <Sparks key={i} {...spot(hit.cell, lab.size)} ms={ms(hit.at)} />)}
      {beam.stops.map((stop, i) => (stop.crate === null
        ? <Sparks key={i} x={stop.x * 100} y={stop.y * 100} ms={ms(stop.at)} small />
        : <Puff key={i} x={stop.x * 100} y={stop.y * 100} ms={ms(stop.at)} />))}
      {beam.gems.map((hit) => <GemBurst key={hit.cell} {...spot(hit.cell, lab.size)} ms={ms(hit.at)} />)}
    </g>
  );
}

export interface LaserBoardProps {
  lab: LaserLayout;
  /** Degrees each mirror (lying flat) is turned by; keeps growing so it always spins the same way. */
  angles: readonly number[];
  slants: readonly Slant[];
  /** The light in flight; null = laser off. */
  beam: Beam | null;
  /** Changes with every shot, so the flight starts over. */
  shot?: number;
  /** Milliseconds per cell. */
  pace: number;
  dots?: boolean;
  /** Mirrors to mark as "this one had to turn". */
  arrows?: readonly number[];
  onTurn?: (mirror: number) => void;
  disabled?: boolean;
  className?: string;
}

export function LaserBoard({ lab, angles, slants, beam, shot = 0, pace, dots, arrows = [], onTurn, disabled = false, className = "" }: LaserBoardProps) {
  const { size, laser } = lab;
  const full = size * 100 + 2 * PAD;
  const hit = hitOf(size, full);
  const view = `${-PAD} ${-PAD} ${full} ${full}`;
  const gun = spot(laser.cell, size);
  const share = (units: number) => `${(units / full) * 100}%`;
  const hitMs = (cell: number) => {
    const stop = beam?.stops.find((item) => item.crate === cell);
    return stop ? Math.round(stop.at * pace) : null;
  };
  return (
    <div className={`spy-laser-board ${className}`} role="group" aria-label={SPYLASER.board}>
      <svg viewBox={view} aria-hidden="true">
        <LaserDefs />
        <Floor size={size} pad={PAD} />
        {dots && !beam && <Dots lab={lab} />}
        {lab.crates.map((cell) => <Crate key={cell} {...spot(cell, size)} hitMs={hitMs(cell)} />)}
        {lab.gems.map((cell) => <g key={cell} transform={`translate(${spot(cell, size).x} ${spot(cell, size).y})`}><g className="spy-laser-gem"><Gem /></g></g>)}
        {lab.splitter && <Splitter {...spot(lab.splitter.cell, size)} slant={lab.splitter.slant} />}
      </svg>
      {lab.mirrors.map((mirror, i) => {
        const { x, y } = spot(mirror.cell, size);
        const bolted = mirror.bolted === true;
        const place = { left: share(x + PAD - hit / 2), top: share(y + PAD - hit / 2), width: share(hit), height: share(hit) };
        const art = (
          <svg viewBox={`${-hit / 2} ${-hit / 2} ${hit} ${hit}`} aria-hidden="true">
            <MirrorBase bolted={bolted} />
            <g className="spy-laser-glass" style={{ transform: `rotate(${angles[i]}deg)` }}><MirrorGlass bolted={bolted} /></g>
            {arrows.includes(i) && <TurnArrows />}
          </svg>
        );
        if (bolted || !onTurn) return <span key={mirror.cell} className="spy-laser-mirror" style={place}>{art}</span>;
        return (
          <button
            key={mirror.cell} type="button" className="spy-laser-mirror" style={place} disabled={disabled} data-testid={`spy-laser-mirror-${i}`}
            data-slant={slants[i]} aria-label={SPYLASER.mirror(i + 1, slants[i])} onClick={() => onTurn(i)}
          >
            {art}
          </button>
        );
      })}
      <svg className="spy-laser-over" viewBox={view} aria-hidden="true">
        {beam && <BeamLayer key={shot} beam={beam} lab={lab} pace={pace} />}
        <LaserGun x={gun.x - DX[laser.dir] * 50} y={gun.y - DY[laser.dir] * 50} dir={laser.dir as Dir} firing={beam !== null} />
      </svg>
    </div>
  );
}
