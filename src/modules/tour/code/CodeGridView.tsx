// The one Code Lab grid every widget, teach card and demo draws on: a little
// garden map of soft stepping-stone tiles, rocks, stars, a flag and Pogo
// himself, who hops from tile to tile while a program runs. Purely a view —
// runs are played by useRun, judging lives in engine/code.
import type { CSSProperties } from "react";
import type { CodeGrid, Dir } from "../../../engine/code/types";
import { CODE } from "../../../strings/code";
import { Pogo } from "../../../ui/tour/Pogo";
import { BumpIcon, FlagIcon, PinIcon, RockFace, StarIcon } from "./CodeGlyphs";
import { colOf, rowOf } from "./codeRun";
import type { PogoPose } from "./useRun";
import "./code.css";
import "./codeFx.css";

const S = CODE.exercise;

const RAYS = [0, 1, 2, 3, 4, 5, 6, 7];

const DELTA: Record<Dir, readonly [number, number]> = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };

export interface CodeGridViewProps {
  grid: CodeGrid;
  pogo: PogoPose;
  /** A see-through second Pogo: the end of the preview, the trace pin, the debug "watch" run. */
  ghost?: PogoPose | null;
  /** A dotted path through these squares (the live preview). */
  path?: number[] | null;
  /** The dotted path ends in a bump: a little spark on that edge. */
  bumpAt?: { sq: number; dir: Dir } | null;
  /** Numbered footprints on these squares (teach cards; the start is skipped). */
  trail?: number[] | null;
  /** Stars still to grab (default: all of them). Grabbed ones pop away. */
  stars?: number[];
  /** The trace answer the child picked. */
  pin?: number | null;
  /** A soft ring on a square (where the child tapped, in a teach card). */
  ring?: number | null;
  /** The flag was reached: sparkle. */
  won?: boolean;
  /** Tappable squares (trace). Without it the grid is a picture. */
  onSquare?: (sq: number) => void;
  disabled?: boolean;
  className?: string;
}

function at(sq: number, size: number, extra?: Record<string, string | number>): CSSProperties {
  return { "--c": colOf(sq, size), "--r": rowOf(sq, size), ...extra } as CSSProperties;
}

function animClass(pose: PogoPose): string {
  if (pose.hop === 0) return "";
  return `${pose.bonk ? "is-bonk" : "is-hop"}-${pose.hop % 2}`;
}

function Token({ pose, size, ghost = false }: { pose: PogoPose; size: number; ghost?: boolean }) {
  const [dx, dy] = pose.dir ? DELTA[pose.dir] : [0, 0];
  const mood = ghost ? "idle" : pose.mood;
  return (
    <span
      className={["cgd-token", ghost ? "is-ghost" : "", pose.dir ? "lean-" + pose.dir : "", pose.hop === 0 ? "is-rest" : ""].join(" ")}
      style={at(pose.at, size, { "--dx": dx, "--dy": dy, "--ax": Math.abs(dx), "--ay": Math.abs(dy) })} data-testid={ghost ? "code-ghost" : "code-pogo"} data-at={pose.at}
    >
      <span className={`cgd-shadow ${pose.bonk ? "" : animClass(pose)}`} />
      <span className={`cgd-hop ${animClass(pose)}`}>
        <Pogo mood={mood} still={mood === "idle"} size={40} replayKey={pose.hop} />
      </span>
      {pose.hop > 0 && !pose.bonk && <span key={pose.hop} className="cgd-dust"><i /><i /><i /><i /></span>}
      {pose.bonk && (
        <span key={`b${pose.hop}`} className="cgd-ouch">
          <BumpIcon />
          <span className="cgd-dizzy"><StarIcon /><StarIcon /><StarIcon /></span>
        </span>
      )}
    </span>
  );
}

/** What Pogo's last step did to the ground: the stone he landed on, the rock (or edge) he ran into. */
function impact(pose: PogoPose, size: number): { landed: number; bumped: number; edge: boolean } {
  if (pose.hop === 0) return { landed: -1, bumped: -1, edge: false };
  if (!pose.bonk || !pose.dir) return { landed: pose.at, bumped: -1, edge: false };
  const [dx, dy] = DELTA[pose.dir];
  const col = colOf(pose.at, size) + dx;
  const row = rowOf(pose.at, size) + dy;
  const inside = col >= 0 && row >= 0 && col < size && row < size;
  return { landed: -1, bumped: inside ? row * size + col : -1, edge: !inside };
}

/** The flag dances when it is reached and perks up when Pogo is one hop away. */
function flagMood(grid: CodeGrid, pose: PogoPose, won: boolean): string {
  if (won) return "is-won";
  if (pose.hop === 0 || grid.goal < 0) return "";
  const { size, goal } = grid;
  const hops = Math.abs(colOf(goal, size) - colOf(pose.at, size)) + Math.abs(rowOf(goal, size) - rowOf(pose.at, size));
  return hops <= 1 ? "is-eager" : "";
}

function StarSpot({ got }: { got: boolean }) {
  return (
    <>
      <StarIcon className={`cgd-star ${got ? "is-got" : ""}`} />
      {got && <span className="cgd-star-pop">{RAYS.slice(0, 6).map((i) => <i key={i} style={{ "--a": `${i * 60}deg` } as CSSProperties} />)}</span>}
    </>
  );
}

function tileClass(grid: CodeGrid, sq: number): string {
  const tone = (rowOf(sq, grid.size) + colOf(sq, grid.size)) % 2 === 0 ? "is-a" : "is-b";
  return `cgd-tile ${tone} ${grid.walls.includes(sq) ? "is-wall" : ""} ${sq === grid.start ? "is-start" : ""}`;
}

interface TileArtProps {
  grid: CodeGrid;
  sq: number;
  /** Its star has been picked up. */
  got: boolean;
  /** Pogo just ran into this rock. */
  bumped: boolean;
  ringed: boolean;
  /** Class of the goal flag, when it stands here. */
  flag: string | null;
}

/** What stands on one stone: a rock, the start pad, a star, the flag, a ring. */
function TileArt({ grid, sq, got, bumped, ringed, flag }: TileArtProps) {
  return (
    <>
      {grid.walls.includes(sq) && (
        <>
          <span className={`cgd-rock rock-${sq % 3} ${bumped ? "is-bumped" : ""}`} />
          <RockFace awake={bumped} />
        </>
      )}
      {sq === grid.start && <span className="cgd-pad" />}
      {grid.stars.includes(sq) && <StarSpot got={got} />}
      {flag !== null && <FlagIcon className={flag} />}
      {ringed && <span className="cgd-ring" />}
    </>
  );
}

function squareLabel(grid: CodeGrid, sq: number, pogoAt: number, stars: number[]): string {
  const row = rowOf(sq, grid.size) + 1;
  const col = colOf(sq, grid.size) + 1;
  if (sq === pogoAt) return S.squareStart(row, col);
  return stars.includes(sq) ? S.squareStar(row, col) : S.square(row, col);
}

function center(sq: number, size: number): string {
  return `${colOf(sq, size) + 0.5},${rowOf(sq, size) + 0.5}`;
}

/** The dotted preview path (+ a spark where it bumps). */
function PathLine({ path, bumpAt, size }: { path: number[]; bumpAt?: { sq: number; dir: Dir } | null; size: number }) {
  const points = path.map((sq) => center(sq, size)).join(" ");
  let spark: { x: number; y: number } | null = null;
  if (bumpAt) {
    const [dx, dy] = DELTA[bumpAt.dir];
    spark = { x: colOf(bumpAt.sq, size) + 0.5 + dx * 0.44, y: rowOf(bumpAt.sq, size) + 0.5 + dy * 0.44 };
  }
  return (
    <svg className="cgd-path" viewBox={`0 0 ${size} ${size}`} aria-hidden="true" data-testid="code-preview">
      {path.length > 1 && <polyline className="cgd-path-under" points={points} />}
      {path.length > 1 && <polyline className="cgd-path-dots" points={points} />}
      {spark && (
        <g className="cgd-path-bump" transform={`translate(${spark.x} ${spark.y})`}>
          <path d="M0 -0.2 0.06 -0.06 0.2 0 0.06 0.06 0 0.2 -0.06 0.06 -0.2 0 -0.06 -0.06Z" />
        </g>
      )}
    </svg>
  );
}

/** Numbered footprints (teach cards). A square visited twice keeps its first number. */
function Trail({ trail, size }: { trail: number[]; size: number }) {
  const seen = new Set<number>();
  return (
    <>
      {trail.slice(1).map((sq, k) => {
        if (seen.has(sq)) return null;
        seen.add(sq);
        return <span key={k} className="cgd-step" style={at(sq, size, { "--k": k })}><b>{k + 1}</b></span>;
      })}
    </>
  );
}

export function CodeGridView({
  grid, pogo, ghost = null, path = null, bumpAt = null, trail = null, stars, pin = null, ring = null, won = false,
  onSquare, disabled = false, className = "",
}: CodeGridViewProps) {
  const { size } = grid;
  const left = stars ?? grid.stars;
  const tappable = Boolean(onSquare);

  const hit = impact(ghost?.bonk ? ghost : pogo, size);
  const landing = `is-land-${pogo.hop % 2}`;
  const flag = flagMood(grid, pogo, won);

  const tiles = Array.from({ length: size * size }, (_, sq) => {
    const tile = (
      <TileArt
        grid={grid} sq={sq} got={!left.includes(sq)} bumped={sq === hit.bumped} ringed={sq === ring}
        flag={sq === grid.goal ? `cgd-flag ${flag}` : null}
      />
    );
    const landed = sq === hit.landed ? landing : "";
    const cls = `${tileClass(grid, sq)} ${sq === pin ? "is-pinned" : ""} ${landed}`;
    if (!tappable || grid.walls.includes(sq)) return <div key={sq} className={cls}>{tile}</div>;
    return (
      <button
        key={sq} type="button" className={cls} disabled={disabled} data-testid={`code-sq-${sq}`}
        aria-label={squareLabel(grid, sq, pogo.at, left)} aria-pressed={sq === pin}
        onClick={() => onSquare?.(sq)}
      >
        {tile}
      </button>
    );
  });

  return (
    <div
      className={`cgd ${hit.edge ? "is-thud" : ""} ${tappable ? "is-tappable" : ""} ${className}`} style={{ "--n": size } as CSSProperties}
      data-testid="code-grid"
    >
      <div className="cgd-field">
        <div className="cgd-tiles">{tiles}</div>
        <div className="cgd-layer" aria-hidden="true">
          {path && path.length > 0 && <PathLine path={path} bumpAt={bumpAt} size={size} />}
          {trail && <Trail trail={trail} size={size} />}
          {won && grid.goal >= 0 && (
            <span className="cgd-burst" style={at(grid.goal, size)}>
              {RAYS.map((i) => <i key={i} style={{ "--a": `${i * 45}deg` } as CSSProperties} />)}
            </span>
          )}
          {ghost && <Token pose={ghost} size={size} ghost />}
          {pin !== null && (
            <span className="cgd-pin" style={at(pin, size)} key={pin}>
              <PinIcon />
            </span>
          )}
          <Token pose={pogo} size={size} />
        </div>
      </div>
      {pin !== null && <span className="cgd-sr" aria-live="polite">{S.pinned}</span>}
    </div>
  );
}
