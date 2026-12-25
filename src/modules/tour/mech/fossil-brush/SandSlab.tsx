// The stone with its fossil(s) under a cover of sand. Rubbing goes straight to
// the SandField (no React render per move); `children` is what stands on the
// stone once it is clean (the brass name tag).
import { forwardRef, useEffect, useImperativeHandle, useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import type { BrushFossil } from "../../../../engine/mech/fossil-brush";
import { FOSSILBRUSH } from "../../../../strings/mech/fossil-brush";
import { DinoArt } from "../../../../ui/dino/DinoArt";
import { BrushArt, StoneMarks } from "./brushArt";
import { SandField } from "./SandField";

export interface SlabHandle {
  sweep: () => void;
  rubTo: (x: number, y: number) => void;
  lift: () => void;
  size: () => { width: number; height: number };
}

interface SandSlabProps {
  fossils: BrushFossil[];
  seed: number;
  clean: boolean;
  disabled?: boolean;
  onClean: () => void;
  /** A finger or the mouse was put on the sand. */
  onTouch?: () => void;
  silent?: () => boolean;
  children?: ReactNode;
}

const fossilStyle = (fossil: BrushFossil, i: number) => ({
  "--flip": fossil.flip ? -1 : 1, "--tilt": `${fossil.tilt}deg`, "--zoom": fossil.zoom, "--i": i,
}) as CSSProperties;

export const SandSlab = forwardRef<SlabHandle, SandSlabProps>(function SandSlab(
  { fossils, seed, clean, disabled = false, onClean, onTouch, silent, children }, ref,
) {
  const box = useRef<HTMLDivElement>(null);
  const damp = useRef<HTMLCanvasElement>(null);
  const dry = useRef<HTMLCanvasElement>(null);
  const grains = useRef<HTMLCanvasElement>(null);
  const brush = useRef<HTMLDivElement>(null);
  const field = useRef<SandField | null>(null);
  const rubbing = useRef<number | null>(null);
  const events = useRef({ onClean, silent });
  useEffect(() => {
    events.current = { onClean, silent };
  });

  useEffect(() => {
    if (!box.current || !damp.current || !dry.current || !grains.current || !brush.current) return undefined;
    const made = new SandField(
      { box: box.current, damp: damp.current, dry: dry.current, grains: grains.current, brush: brush.current },
      { seed, onClean: () => events.current.onClean(), silent: () => events.current.silent?.() ?? false },
    );
    field.current = made;
    return () => { made.destroy(); field.current = null; };
  }, [seed]);

  useImperativeHandle(ref, () => ({
    sweep: () => field.current?.sweep(),
    rubTo: (x, y) => field.current?.rubTo(x, y),
    lift: () => field.current?.lift(),
    size: () => ({ width: box.current?.clientWidth ?? 0, height: box.current?.clientHeight ?? 0 }),
  }), []);

  const rub = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    field.current?.rubTo(event.clientX - rect.left, event.clientY - rect.top);
  };
  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || clean || rubbing.current !== null || (event.pointerType === "mouse" && event.button !== 0)) return;
    rubbing.current = event.pointerId;
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* synthetic pointer: moves still arrive */ }
    onTouch?.();
    field.current?.lift();
    rub(event);
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (rubbing.current !== event.pointerId) return;
    if (disabled) up(event); else rub(event);
  };
  function up(event: PointerEvent<HTMLDivElement>) {
    if (rubbing.current !== event.pointerId) return;
    rubbing.current = null;
    field.current?.lift();
  }

  return (
    <div className="fossil-brush-slab" data-clean={clean || undefined} role="group" aria-label={clean ? FOSSILBRUSH.slabClean : FOSSILBRUSH.slab}>
      <div className="fossil-brush-stone">
        <StoneMarks />
        <div className="fossil-brush-bones" data-count={fossils.length}>
          {fossils.map((fossil, i) => (
            <div key={fossil.species} className="fossil-brush-fossil" style={fossilStyle(fossil, i)}><DinoArt species={fossil.species} look="bones" /></div>
          ))}
        </div>
        {children}
        {!clean && <div className="fossil-brush-sand" aria-hidden="true"><canvas ref={damp} /><canvas ref={dry} /></div>}
        {clean && <span className="fossil-brush-shine" aria-hidden="true" />}
      </div>
      {!clean && (
        <div ref={box} className="fossil-brush-rub" data-testid="fossil-brush-sand" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up}>
          <canvas ref={grains} className="fossil-brush-grains" aria-hidden="true" />
          <div ref={brush} className="fossil-brush-brush" aria-hidden="true"><BrushArt /></div>
        </div>
      )}
    </div>
  );
});
