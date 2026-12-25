// The quiet scene behind a lesson, one per course (fxThemes.ts picks it): a
// turning globe, a chess floor, ticking cogs... Low contrast on purpose: the puzzle is always the brightest
// thing on screen. Only transforms move, slowly; without motion it is a still.
import { memo, type CSSProperties, type ReactNode } from "react";
import type { BackdropKind } from "./fxThemes";
import "./backdrop.css";

/** Drifting specks: place, size and pace, spread out by golden-ratio steps. */
const MOTES = Array.from({ length: 9 }, (_, i) => ({
  "--lbg-x": `${Math.round(((i * 0.618 + 0.08) % 1) * 100)}%`,
  "--lbg-y": `${Math.round(((i * 0.382 + 0.2) % 1) * 100)}%`,
  "--lbg-s": `${(0.6 + ((i * 7) % 5) * 0.2).toFixed(1)}`,
  "--lbg-t": `${17 + ((i * 5) % 9)}s`,
  "--lbg-w": `${-i * 2.7}s`,
} as CSSProperties));

function Motes() {
  return <div className="lbg-motes">{MOTES.map((style, i) => <i key={i} style={style} />)}</div>;
}

function cogPath(teeth: number, outer: number, inner: number): string {
  const step = (Math.PI * 2) / teeth;
  const at = (r: number, a: number) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  const spots = Array.from({ length: teeth }, (_, i) => {
    const a = i * step;
    return [at(inner, a - step * 0.32), at(outer, a - step * 0.18), at(outer, a + step * 0.18), at(inner, a + step * 0.32)];
  });
  return `M${spots.flat().join("L")}Z`;
}
const COG = cogPath(12, 98, 78);
const HOURS = Array.from({ length: 12 }, (_, i) => i * 30);

function Cog({ className }: { className: string }) {
  return (
    <svg className={`lbg-cog ${className}`} viewBox="-100 -100 200 200">
      <path d={`${COG}M38 0A38 38 0 1 0-38 0 38 38 0 1 0 38 0Z`} fillRule="evenodd" />
    </svg>
  );
}

const SCENES: Record<BackdropKind, () => ReactNode> = {
  globe: () => (
    <>
      <svg className="lbg-globe" viewBox="-104 -104 208 208">
        <circle className="lbg-sea" r="100" />
        <circle r="100" /><ellipse rx="66" ry="100" /><ellipse rx="26" ry="100" />
        <path d="M-100 0H100M-87-50Q0-34 87-50M-87 50Q0 66 87 50" />
      </svg>
      <div className="lbg-orbit">
        <svg viewBox="0 0 40 40"><path d="M37 20c0-2-3-3-6-3h-7L15 4h-4l5 13H9l-4-5H2l3 8-3 8h3l4-5h7l-5 13h4l9-13h7c3 0 6-1 6-3z" /></svg>
      </div>
    </>
  ),
  board: () => <div className="lbg-floor"><div className="lbg-tiles" /></div>,
  discs: () => <div className="lbg-discs" />,
  grid: () => <><div className="lbg-dots" /><Motes /></>,
  clock: () => (
    <>
      <svg className="lbg-dial" viewBox="-104 -104 208 208">
        <circle r="100" /><circle r="84" strokeDasharray="1 7.8" />
        {HOURS.map((turn) => <path key={turn} d="M0-96v14" transform={`rotate(${turn})`} />)}
      </svg>
      <Cog className="is-a" />
      <Cog className="is-b" />
    </>
  ),
  layers: () => (
    <>
      <div className="lbg-build">
        <div className="lbg-slices" />
        <svg className="lbg-nozzle" viewBox="0 0 40 40">
          <path d="M11 2h18v10H11zM6 12h28v14H6zM11 26h18l-6 10h-6z" />
          <circle cx="20" cy="38" r="3" />
        </svg>
      </div>
      <Motes />
    </>
  ),
  lattice: () => <><div className="lbg-lattice" /><Motes /></>,
  petals: () => <><div className="lbg-quilt" /><Motes /></>,
  stars: () => <Motes />,
};

/** `hue` tints the scenes that take the course's own colour. */
export const LessonBackdrop = memo(function LessonBackdrop({ kind, hue }: { kind: BackdropKind; hue: string }) {
  const Scene = SCENES[kind];
  return (
    <div className={`lbg lbg-on-${kind}`} style={{ "--lbg-hue": hue } as CSSProperties} aria-hidden="true">
      <Scene />
    </div>
  );
});
