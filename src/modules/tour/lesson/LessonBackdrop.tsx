// The quiet scene behind a lesson, one per course (fxThemes.ts picks it): sand
// strata with drifting dust, a night-blue blueprint under a slow searchlight, a
// chess floor... Low contrast on purpose: the puzzle is always the brightest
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
  strata: () => (
    <>
      <svg className="lbg-strata" viewBox="0 0 400 300" preserveAspectRatio="none">
        <path fill="#3b2632" d="M0 34C60 12 120 52 200 34s140-26 200 4v262H0z" />
        <path fill="#4a2f33" d="M0 96c70 22 130-18 210 2s130 18 190-6v208H0z" />
        <path fill="#5a3a35" d="M0 160c60-16 120 20 200 8s140-20 200 6v126H0z" />
        <path fill="#6a4738" d="M0 228c80 18 130-12 210 0s130 14 190-6v78H0z" />
        <g fill="none" stroke="#ffd9a0" strokeOpacity={0.09} strokeWidth={2} strokeDasharray="14 10 4 12">
          <path d="M0 66c70 14 130-18 210 2s130 10 190-6" />
          <path d="M0 132c60-10 120 20 200 6s140-16 200 6" />
          <path d="M0 200c80 14 130-12 210 0s130 12 190-6" />
        </g>
      </svg>
      <svg className="lbg-relic is-shell" viewBox="0 0 100 100">
        <path d="M50 52c4-5 12-1 11 6-1 10-15 13-22 5-9-11-1-28 14-29 20-1 32 19 25 37-9 22-41 26-57 7C3 57 14 20 43 12c25-6 46 8 52 26" />
        <path d="M39 63l-14 9M41 38 31 26M62 38l8-13M75 53h15M72 72l12 9M52 80l3 13" />
      </svg>
      <svg className="lbg-relic is-bone" viewBox="0 0 120 50">
        <path d="M26 17a12 12 0 1 0-15 8 12 12 0 1 0 15 8h68a12 12 0 1 0 15-8 12 12 0 1 0-15-8z" />
      </svg>
      <Motes />
    </>
  ),
  blueprint: () => (
    <>
      <div className="lbg-grid" />
      <svg className="lbg-plan" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="76" /><circle cx="100" cy="100" r="52" strokeDasharray="6 7" /><circle cx="100" cy="100" r="14" />
        <path d="M100 6v44M100 150v44M6 100h44M150 100h44" />
      </svg>
      <svg className="lbg-plan is-low" viewBox="0 0 200 140">
        <path d="M8 132V60h54V22h76v50h54v60zM62 60v28M62 106v26M138 72v22M138 112v20" />
        <path strokeDasharray="5 8" d="M30 132V96h70V44h20" />
      </svg>
      <div className="lbg-beam" />
    </>
  ),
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
        <path className="lbg-hand" d="M0 14V-66" />
      </svg>
      <Cog className="is-a" />
      <Cog className="is-b" />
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
