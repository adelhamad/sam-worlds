// The big upright slider that carries the cut: drag it, tap anywhere on it, or
// use the arrows above and below for one layer at a time.
import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { SPACE } from "../../../../strings/print/space";

const S = SPACE.slice;

function Chevron({ down = false }: { down?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
      <path d={down ? "M5 8.5l7 7 7-7" : "M5 15.5l7-7 7 7"} fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

interface SliderProps {
  layers: number;
  layer: number;
  disabled: boolean;
  onLayer: (layer: number) => void;
}

export function SliceSlider({ layers, layer, disabled, onLayer }: SliderProps) {
  const track = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  const top = layers - 1;
  const follow = (e: PointerEvent) => {
    const box = track.current?.getBoundingClientRect();
    if (!box) return;
    // Each layer owns an equal band of the track.
    const band = Math.floor(((box.bottom - e.clientY) / box.height) * layers);
    onLayer(Math.min(top, Math.max(0, band)));
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    held.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    follow(e);
  };
  const keys = (e: KeyboardEvent) => {
    const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
    if (!by || disabled) return;
    e.preventDefault();
    onLayer(Math.min(top, Math.max(0, layer + by)));
  };
  return (
    <div className="pl-slice-slider">
      <button type="button" className="tbtn pl-slice-step" aria-label={S.up} data-testid="pl-cut-up" disabled={disabled || layer >= top} onClick={() => onLayer(layer + 1)}><Chevron /></button>
      <div
        ref={track} className={`pl-slice-track ${disabled ? "is-off" : ""}`} data-testid="pl-cut-track" style={{ "--layers": layers, "--at": layer } as CSSProperties}
        role="slider" tabIndex={disabled ? -1 : 0} aria-label={S.slider} aria-orientation="vertical" aria-valuemin={1} aria-valuemax={layers} aria-valuenow={layer + 1}
        onPointerDown={down} onPointerMove={(e) => { if (held.current && !disabled) follow(e); }}
        onPointerUp={() => { held.current = false; }} onPointerCancel={() => { held.current = false; }} onKeyDown={keys}
      >
        {Array.from({ length: layers }, (_, i) => <i key={i} className={i <= layer ? "is-under" : ""} />)}
        <span className="pl-slice-knob"><b>{layer + 1}</b></span>
      </div>
      <button type="button" className="tbtn pl-slice-step" aria-label={S.down} data-testid="pl-cut-down" disabled={disabled || layer <= 0} onClick={() => onLayer(layer - 1)}><Chevron down /></button>
    </div>
  );
}
