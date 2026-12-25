// The picture of a film: one 3D canvas for the whole show, with drawn things on
// top that know where the 3D spots are, and room at the bottom for a control.
import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { ViewOptions } from "../../three/api";
import { PrintCanvas } from "../../three/PrintCanvas";
import { projector, type Projector } from "./project";
import type { Film } from "./useFilm";
import "./kit.css";

export interface StageBox {
  w: number;
  h: number;
  /** 3D spot → pixels in the picture. */
  at: Projector;
}

interface StageCanvasProps<A> {
  film: Film<A>;
  /** A module constant: a change builds a new scene. Use `orbit: false`. */
  options: ViewOptions;
  /** What is to be seen, for screen readers. */
  label: string;
  /** Drawn on top of the picture; gets its size and the projector. */
  children?: (box: StageBox) => ReactNode;
  /** The control under the picture. `dock` keeps its room free in every beat, so the picture never jumps. */
  dock?: ReactNode;
  hasDock?: boolean;
  className?: string;
  /** Fades or dims the 3D while something drawn tells the story. */
  dim?: "none" | "soft" | "dark" | "gone";
}

export function StageCanvas<A>({ film, options, label, children, dock, hasDock = dock !== undefined, className = "", dim = "none" }: StageCanvasProps<A>) {
  const root = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const spot = root.current;
    if (!spot) return undefined;
    // Hidden for a moment = no size: keep the old one, or a half-done ask would start over.
    const look = () => { if (spot.clientWidth > 0 && spot.clientHeight > 0) setSize({ w: spot.clientWidth, h: spot.clientHeight }); };
    look();
    const watch = new ResizeObserver(look);
    watch.observe(spot);
    return () => watch.disconnect();
  }, []);
  const box = useMemo<StageBox | null>(() => (size ? { ...size, at: projector(options, size.w, size.h) } : null), [size, options]);
  return (
    <div className={`pl-film ${hasDock ? "has-dock" : ""} ${className}`} data-beat={film.beatId}>
      <div ref={root} className="pl-film-view">
        <div className={`pl-film-3d is-${dim}`}>
          <PrintCanvas options={options} label={label} onReady={film.onView} />
        </div>
        {box && <div className="pl-film-over">{children?.(box)}</div>}
      </div>
      {hasDock && <div className="pl-film-dock">{dock}</div>}
    </div>
  );
}
