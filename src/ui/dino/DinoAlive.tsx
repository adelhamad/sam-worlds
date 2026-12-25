// The living dinosaur and its silhouette, painted from the point data in ./art.
// The skin is outlined first and filled after, so body and tail read as one shape.
import { useId } from "react";
import { ALIVE } from "./art/alive";
import { blob, line } from "./art/shape";
import type { Layer, Paint, Palette } from "./art/types";
import type { SpeciesId } from "./species";

const INK = "#16123a";
const FIXED: Partial<Record<Paint, string>> = { ink: INK, white: "#fffaf0", mouth: "#8c2347", claw: "#fff1d6", blush: "#ff6f8f" };
const EDGE = 3.4;

const paintOf = (c: Paint, palette: Palette) => FIXED[c] ?? palette[c as keyof Palette];

function Shape({ layer, palette }: { layer: Layer; palette: Palette }) {
  const colour = paintOf(layer.c, palette);
  if (layer.open) return <path d={line(layer.p)} fill="none" stroke={colour} strokeWidth={layer.w ?? 2.5} strokeLinecap="round" />;
  const edge = layer.bare ? {} : { stroke: INK, strokeWidth: EDGE, strokeLinejoin: "round" as const };
  return <path d={blob(layer.p)} fill={colour} opacity={layer.c === "blush" ? 0.55 : undefined} {...edge} />;
}

const draw = (layers: Layer[] | undefined, palette: Palette) => layers?.map((layer, i) => <Shape key={i} layer={layer} palette={palette} />);

export function DinoAlive({ species }: { species: SpeciesId }) {
  const art = ALIVE[species];
  const id = useId().replace(/:/g, "");
  const { palette, eye } = art;
  const [body, tail] = [blob(art.body), blob(art.tail)];
  const turn = { transformOrigin: `${art.hip[0]}px ${art.hip[1]}px` };
  const outline = { fill: INK, stroke: INK, strokeWidth: EDGE * 1.9, strokeLinejoin: "round" as const };
  return (
    <>
      <defs>
        <clipPath id={`${id}b`}><path d={body} /></clipPath>
        <clipPath id={`${id}t`}><path d={tail} /></clipPath>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.34" />
          <stop offset="0.42" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.62" stopColor={palette.deep} stopOpacity="0" />
          <stop offset="1" stopColor={palette.deep} stopOpacity="0.5" />
        </linearGradient>
      </defs>
      <ellipse cx="152" cy="185" rx="112" ry="7" fill={INK} opacity="0.22" />
      <g className="dino-breath">
        {draw(art.back, palette)}
        <g className="dino-tail" style={turn}><path d={tail} {...outline} /></g>
        <path d={body} {...outline} />
        <g className="dino-tail" style={turn}>
          <path d={tail} fill={palette.main} />
          <g clipPath={`url(#${id}t)`}>{draw(art.tailMarks, palette)}<path d={tail} fill={`url(#${id}s)`} /></g>
          {draw(art.tailTop, palette)}
        </g>
        <path d={body} fill={palette.main} />
        <g clipPath={`url(#${id}b)`}>
          {draw(art.bodyMarks, palette)}
          <path d={body} fill={`url(#${id}s)`} />
        </g>
        {draw(art.front, palette)}
        <g className="dino-eye" style={{ transformOrigin: `${eye.x}px ${eye.y}px` }}>
          <circle cx={eye.x} cy={eye.y} r={eye.r} fill="#fffdf6" stroke={INK} strokeWidth="2.4" />
          <circle cx={eye.x + eye.r * 0.22} cy={eye.y + eye.r * 0.08} r={eye.r * 0.62} fill={INK} />
          <circle cx={eye.x + eye.r * 0.48} cy={eye.y - eye.r * 0.26} r={eye.r * 0.24} fill="#fff" />
        </g>
      </g>
    </>
  );
}

const solid = (layer: Layer) => !layer.bare && !layer.open;

/** One flat shape in the current text colour. */
export function DinoShadow({ species }: { species: SpeciesId }) {
  const art = ALIVE[species];
  const layers = [...art.back, ...(art.tailTop ?? []), ...art.front].filter(solid).map((layer) => blob(layer.p));
  return (
    <g fill="currentColor" stroke="currentColor" strokeWidth={EDGE} strokeLinejoin="round">
      {[blob(art.tail), blob(art.body), ...layers].map((d, i) => <path key={i} d={d} />)}
    </g>
  );
}
