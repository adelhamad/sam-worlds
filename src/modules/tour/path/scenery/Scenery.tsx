// The place a course path travels through: a sky and a few strips of land
// behind the trail. Scrolling down walks past them sideways, near ones faster.
// Purely decorative — hidden from readers, never takes a tap.
import { memo, useRef, type CSSProperties } from "react";
import { sceneOf } from "./scenes";
import { useParallax, useSceneFrame } from "./useParallax";
import "./scenery.css";

export const Scenery = memo(function Scenery({ courseId }: { courseId: string }) {
  const scene = sceneOf(courseId);
  const root = useRef<HTMLDivElement>(null);
  const { scale, width } = useSceneFrame();
  useParallax(root, scale);

  return (
    <div className="tsc" ref={root} aria-hidden="true" style={{ "--u": scale } as CSSProperties}>
      <div className="tsc-sky" style={{ background: scene.sky }} />
      <div className="tsc-sky" data-late="" style={{ background: scene.late, opacity: 0 }} />
      <div className="tsc-aloft">{scene.aloft}</div>
      {scene.layers.map((layer, depth) => {
        const tile = Math.round(layer.tile * scale);
        const copies = Math.ceil(width / tile) + 1;
        return (
          <div
            key={layer.id}
            className="tsc-layer"
            data-speed={layer.speed}
            data-tile={tile}
            data-depth={depth + 1}
            style={{ height: Math.round(layer.height * scale) }}
          >
            {Array.from({ length: copies }, (_, i) => (
              <div key={i} className="tsc-tile" style={{ width: tile }}>
                <svg className="tsc-art" viewBox={`0 0 ${layer.tile} ${layer.height}`} preserveAspectRatio="none">{layer.art}</svg>
                {layer.movers}
              </div>
            ))}
          </div>
        );
      })}
      <div className="tsc-veil" />
    </div>
  );
});
