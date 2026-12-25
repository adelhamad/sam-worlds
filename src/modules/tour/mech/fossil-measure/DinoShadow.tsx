// A dinosaur silhouette stretched so that nose and tail end exactly on the scale lines. The
// art keeps free space around the animal, so its real box is measured once it is drawn.
import { useLayoutEffect, useRef, useState } from "react";
import { DinoArt } from "../../../../ui/dino/DinoArt";
import type { SpeciesId } from "../../../../ui/dino/species";

interface Box { x: number; y: number; width: number; height: number }
/** The art's own drawing area, until it is measured. */
const WHOLE: Box = { x: 20, y: 20, width: 280, height: 164 };

/** Lies from x = 0 to x = w; its feet stand on y = h / 2. */
export function DinoShadow({ species, w, h }: { species: SpeciesId; w: number; h: number }) {
  const holder = useRef<SVGSVGElement>(null);
  const [box, setBox] = useState(WHOLE);
  useLayoutEffect(() => {
    const art = holder.current?.querySelector<SVGSVGElement>("svg");
    const found = art?.getBBox();
    if (found && found.width > 10 && found.height > 10) setBox({ x: found.x, y: found.y, width: found.width, height: found.height });
  }, [species]);
  const sx = w / box.width;
  const sy = Math.min(sx, h / box.height);
  return (
    <g transform={`translate(0 ${h / 2 - box.height * sy}) scale(${sx} ${sy}) translate(${-box.x} ${-box.y})`} color="#43210f">
      <svg ref={holder} width="320" height="200" viewBox="0 0 320 200" overflow="visible">
        <DinoArt species={species} look="shadow" />
      </svg>
    </g>
  );
}
