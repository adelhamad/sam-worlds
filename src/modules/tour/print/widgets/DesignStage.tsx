// A 3D view one can MEASURE: seen straight from the front (or the side), with a
// ruler or squared paper drawn exactly to scale behind and over it. A finger
// turns the model as usual — the drawing steps aside meanwhile — and a moment
// after letting go it swings back into line.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { PrintViewHandle, ViewOptions } from "../three/api";
import { PrintCanvas } from "../three/PrintCanvas";
import { projector, sightFor, useBox, type Box, type Facing, type Project, type Room } from "./designSight";

export type StageDrawing = (at: Project, box: Box) => ReactNode;

interface DesignStageProps {
  room: Room;
  label: string;
  onReady: (view: PrintViewHandle) => void;
  set?: ViewOptions["set"];
  facing?: Facing;
  /** Behind the model. */
  back?: StageDrawing;
  /** Over the model. */
  over?: StageDrawing;
  /** A tap (not a drag) at this height, mm. */
  onTap?: (up: number) => void;
  className?: string;
  testId?: string;
  children?: ReactNode;
}

/** How long it stays as he left it. */
const REST_MS = 1900;

export function DesignStage({ room, label, onReady, set = "none", facing = "front", back, over, onTap, className = "", testId, children }: DesignStageProps) {
  const host = useRef<HTMLDivElement>(null);
  const box = useBox(host);
  const { half, low, high } = room;
  const sight = useMemo(() => (box ? sightFor({ half, low, high }, box) : null), [box, half, low, high]);
  const options = useMemo<ViewOptions | null>(() => (sight ? { ...sight, set, look: "front" } : null), [sight, set]);
  const view = useRef<PrintViewHandle | null>(null);
  const [ready, setReady] = useState(false);
  const [level, setLevel] = useState<Facing | null>(null);
  const timer = useRef(0);
  const down = useRef<{ x: number; y: number } | null>(null);

  const settle = useCallback((look: Facing, ms: number) => {
    window.clearTimeout(timer.current);
    void view.current?.lookAt(look, ms).then(() => setLevel(look));
  }, []);
  const made = useCallback((next: PrintViewHandle) => {
    view.current = next;
    setReady(true);
    onReady(next);
  }, [onReady]);
  useEffect(() => {
    if (ready) settle(facing, 550);
  }, [ready, facing, settle]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const at = box && sight ? projector(sight, box) : null;
  const press = (e: React.PointerEvent) => {
    window.clearTimeout(timer.current);
    down.current = { x: e.clientX, y: e.clientY };
  };
  const move = (e: React.PointerEvent) => {
    if (down.current && level && Math.hypot(e.clientX - down.current.x, e.clientY - down.current.y) > 6) setLevel(null);
  };
  const lift = (e: React.PointerEvent<HTMLElement>) => {
    if (!down.current) return;
    if (level && at && onTap && e.type === "pointerup") {
      const top = e.currentTarget.getBoundingClientRect().top;
      const [y0, y1] = [at(0, 0)[1], at(0, 10)[1]];
      onTap(((e.clientY - top - y0) / (y1 - y0)) * 10);
    }
    down.current = null;
    timer.current = window.setTimeout(() => settle(facing, 650), REST_MS);
  };
  const drawing = (draw: StageDrawing | undefined, where: string) => (draw && at && box ? (
    <svg className={`pl-d-sight-ink is-${where} ${level === facing ? "" : "is-away"}`} viewBox={`0 0 ${box.w} ${box.h}`} aria-hidden="true">{draw(at, box)}</svg>
  ) : null);

  return (
    <div
      ref={host} className={`pl-d-sight ${className}`.trim()} data-testid={testId}
      onPointerDown={press} onPointerMove={move} onPointerUp={lift} onPointerCancel={lift}
    >
      {drawing(back, "back")}
      {options && <PrintCanvas options={options} onReady={made} label={label} />}
      {drawing(over, "over")}
      {children}
    </div>
  );
}
