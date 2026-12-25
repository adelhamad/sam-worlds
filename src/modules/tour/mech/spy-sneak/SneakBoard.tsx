// The museum floor with everything on it. Draws a state, decides nothing. With
// `onPoint` it can be drawn on: a finger dragged over the squares, or taps.
import { useId, useRef, type CSSProperties, type PointerEvent } from "react";
import { beamOf, beatOf, type Beat, type SneakMap, type WalkEnd } from "../../../../engine/mech/spy-sneak/grid";
import { SPYSNEAK } from "../../../../strings/mech/spy-sneak";
import { Pogo, type PogoMood } from "../../../../ui/tour/Pogo";
import { Door, Exhibit, KeyArt, KeyShape, Light, Rug, Robot, Tile, Tip, Trail } from "./art";

export interface SneakBoardProps {
  map: SneakMap;
  path: readonly number[];
  /** Index in the path where Pogo stands. */
  step?: number;
  /** Pogo is on the move (tiptoeing). */
  walking?: boolean;
  /** Set when the walk is over. */
  end?: WalkEnd | null;
  /** Which blinking lamps shine right now; null = show both, dimmed. */
  beat?: Beat | null;
  /** Lit squares pulse (teach card). */
  pulse?: boolean;
  className?: string;
  disabled?: boolean;
  /** A square was pointed at; `drag` = the finger slid onto it. */
  onPoint?: (cell: number, drag: boolean) => void;
}

/** Units per square in the drawing (see art.tsx). */
const U = 100;

const MOODS: Record<WalkEnd, PogoMood> = { door: "happy", light: "oops", locked: "think", floor: "think" };

function lightState(own: 0 | Beat, now: Beat | null): "rest" | "on" | "off" {
  if (own === 0) return "on";
  if (now === null) return "rest";
  return own === now ? "on" : "off";
}

function thingAt(map: SneakMap, cell: number, lit: boolean) {
  if (cell === map.start) return "start";
  if (cell === map.door) return "door";
  if (cell === map.key) return "key";
  if (map.blocks.includes(cell)) return "exhibit";
  if (map.lamps.some((lamp) => lamp.at === cell)) return "lamp";
  return lit ? "light" : "dark";
}

function Walker({ map, path, step, walking, end }: { map: SneakMap; path: readonly number[]; step: number; walking: boolean; end: WalkEnd | null }) {
  const cell = path[step];
  const [x, y] = [cell % map.w, Math.floor(cell / map.w)];
  const holds = map.key !== null && path.slice(0, step + 1).includes(map.key);
  const box: CSSProperties = { width: `${100 / map.w}%`, height: `${100 / map.h}%`, transform: `translate(${x * 100}%, ${y * 100}%)` };
  const side = `${y === 0 ? "is-below" : ""} ${x === 0 ? "is-left" : ""} ${x === map.w - 1 ? "is-right" : ""}`;
  return (
    <div className={["spy-sneak-walker", end && `is-${end}`].filter(Boolean).join(" ")} style={box}>
      <div className={["spy-sneak-pogo", walking && `is-tiptoe is-foot-${step % 2}`].filter(Boolean).join(" ")}>
        <Pogo mood={end ? MOODS[end] : "idle"} size={64} />
        {holds && end !== "door" && <svg className="spy-sneak-held" viewBox="0 0 100 100" aria-hidden="true"><KeyShape /></svg>}
      </div>
      {(end === "light" || end === "locked") && <span className={`spy-sneak-say ${side}`} role="status">{end === "light" ? SPYSNEAK.eep : SPYSNEAK.locked}</span>}
    </div>
  );
}

/** The square under a point; between two events every square on the way counts (fast fingers). */
function squaresBetween(map: SneakMap, box: DOMRect, from: [number, number], to: [number, number]): number[] {
  const steps = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / (box.width / map.w / 4)));
  const out: number[] = [];
  for (let i = 1; i <= steps; i++) {
    const x = Math.floor(((from[0] + ((to[0] - from[0]) * i) / steps - box.left) / box.width) * map.w);
    const y = Math.floor(((from[1] + ((to[1] - from[1]) * i) / steps - box.top) / box.height) * map.h);
    const cell = y * map.w + x;
    if (x >= 0 && y >= 0 && x < map.w && y < map.h && out[out.length - 1] !== cell) out.push(cell);
  }
  return out;
}

function Squares({ map, path, disabled, onPoint }: Required<Pick<SneakBoardProps, "map" | "path" | "disabled" | "onPoint">>) {
  const finger = useRef<{ id: number; at: [number, number]; cell: number } | null>(null);
  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || finger.current) return;
    const at: [number, number] = [event.clientX, event.clientY];
    const [cell] = squaresBetween(map, event.currentTarget.getBoundingClientRect(), at, at);
    if (cell === undefined) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    finger.current = { id: event.pointerId, at, cell };
    onPoint(cell, false);
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const held = finger.current;
    if (disabled || held?.id !== event.pointerId) return;
    const at: [number, number] = [event.clientX, event.clientY];
    for (const cell of squaresBetween(map, event.currentTarget.getBoundingClientRect(), held.at, at)) {
      if (cell !== held.cell) onPoint(cell, true);
      held.cell = cell;
    }
    held.at = at;
  };
  const up = (event: PointerEvent<HTMLDivElement>) => {
    if (finger.current?.id === event.pointerId) finger.current = null;
  };
  const lights = new Map(map.lamps.flatMap((lamp) => beamOf(map, lamp).map((cell) => [cell, lamp.beat] as const)));
  return (
    <div
      className="spy-sneak-squares" role="group" aria-label={SPYSNEAK.board(map)}
      style={{ gridTemplateColumns: `repeat(${map.w}, 1fr)`, gridTemplateRows: `repeat(${map.h}, 1fr)` }}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
    >
      {Array.from({ length: map.w * map.h }, (_, cell) => (
        <button
          key={cell} type="button" data-testid={`spy-sneak-cell-${cell}`} disabled={disabled}
          aria-label={SPYSNEAK.square(map, cell, thingAt(map, cell, lights.has(cell)), lights.get(cell) ?? 0, path.indexOf(cell))}
          // Fingers and mice are handled above; this is the keyboard and the switch control.
          onClick={(event) => { if (event.detail === 0) onPoint(cell, false); }}
        />
      ))}
    </div>
  );
}

export function SneakBoard({ map, path, step = 0, walking = false, end = null, beat = null, pulse = false, className = "", disabled = false, onPoint }: SneakBoardProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { w, h } = map;
  const beats = map.lamps.some((lamp) => lamp.beat !== 0);
  const taken = map.key !== null && path.slice(0, step + 1).includes(map.key);
  const spotted = end === "light" ? path[step] : null;
  const now = walking || end ? beatOf(step) : beat;
  const style = { "--w": w, "--h": h } as CSSProperties;
  return (
    <div className={`spy-sneak-board ${pulse ? "is-pulsing" : ""} ${className}`} style={style}>
      <div className="spy-sneak-floor">
        <svg viewBox={`0 0 ${w * U} ${h * U}`} aria-hidden="true" focusable="false">
          <defs>
            <radialGradient id={`${uid}moon`} cx="0.3" cy="0.12" r="1">
              <stop offset="0" stopColor="#a9bcff" stopOpacity={0.3} />
              <stop offset="0.5" stopColor="#6f86e8" stopOpacity={0.06} />
              <stop offset="1" stopColor="#070a26" stopOpacity={0.42} />
            </radialGradient>
          </defs>
          {Array.from({ length: w * h }, (_, cell) => <Tile key={cell} cell={cell} w={w} />)}
          <rect width={w * U} height={h * U} fill={`url(#${uid}moon)`} />
          <Rug cell={map.start} w={w} />
          {map.lamps.map((lamp, i) => (
            <Light key={lamp.at} id={`${uid}l${i}`} cell={lamp.at} cells={beamOf(map, lamp)} w={w} dir={lamp.dir} beat={lamp.beat} state={lightState(lamp.beat, now)} />
          ))}
          <Trail path={path} w={w} beats={beats} />
          <Door id={`${uid}door`} cell={map.door} w={w} open={end === "door"} locked={map.key !== null} shake={end === "locked"} />
          {map.blocks.map((cell, i) => <Exhibit key={cell} cell={cell} w={w} nth={i} />)}
          {map.key !== null && !taken && <KeyArt cell={map.key} w={w} />}
          {map.lamps.map((lamp) => (
            <Robot key={lamp.at} cell={lamp.at} w={w} dir={lamp.dir} beat={lamp.beat} awake={spotted !== null && beamOf(map, lamp).includes(spotted)} />
          ))}
          {onPoint && !walking && !end && <Tip cell={path[path.length - 1]} w={w} />}
        </svg>
        <Walker map={map} path={path} step={step} walking={walking} end={end} />
        {onPoint && <Squares map={map} path={path} disabled={disabled} onPoint={onPoint} />}
      </div>
    </div>
  );
}
