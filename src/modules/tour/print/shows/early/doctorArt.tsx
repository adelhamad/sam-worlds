// Drawings of the "Print Doctor" films: hairs between towers, the lens, the
// side view of a line under the nozzle, honey on a spoon.
import { useId } from "react";
import { INK } from "../../art2d/ink";
import { NozzleArt } from "../kit/art";

interface HairsProps {
  left: number;
  right: number;
  top: number;
  foot: number;
  count: number;
  /** So thin that you hardly see them. */
  faint?: boolean;
  /** Only what the lens covers, bigger. */
  lens?: { x: number; y: number; r: number };
}

export function Hairs({ left, right, top, foot, count, faint = false, lens }: HairsProps) {
  const id = `pl-hair-${useId().replace(/[^a-z0-9]/gi, "")}`;
  const lines = Array.from({ length: count }, (_, i) => {
    const y = top + ((foot - top) * (i + 0.3)) / 9;
    const dip = 8 + ((i * 7) % 5) * 4;
    const slant = (((i * 5) % 7) - 3) * 2;
    return <path key={i} d={`M${left - 3} ${y}Q${(left + right) / 2 + slant * 3} ${y + dip * 1.8} ${right + 3} ${y + slant}`} />;
  });
  if (!lens) return <svg className="pl-hairs" style={{ opacity: faint ? 0.16 : 1 }} aria-hidden="true">{lines}</svg>;
  const zoom = 1.9;
  return (
    <svg className="pl-hairs" aria-hidden="true">
      <defs><clipPath id={id}><circle cx={lens.x} cy={lens.y} r={lens.r * 0.88} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <circle cx={lens.x} cy={lens.y} r={lens.r} fill="#10214d" opacity="0.72" />
        <g transform={`translate(${lens.x * (1 - zoom)} ${lens.y * (1 - zoom)}) scale(${zoom})`}>
          <path d={`M${left - 40} ${top - 12}h40l3 ${foot - top + 30}h-50zM${right + 40} ${top - 12}h-40l-3 ${foot - top + 30}h50z`} style={{ fill: "#ff7a59", stroke: "#c94d30", strokeWidth: 1.6 }} />
          {lines}
        </g>
      </g>
    </svg>
  );
}

export function LensGlass({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <path d="M82 82l27 27" stroke="#5b3fd6" strokeWidth="15" strokeLinecap="round" /><path d="M82 80l27 27" stroke="#8b6cff" strokeWidth="13" strokeLinecap="round" />
      <circle cx="50" cy="52" r="45" fill="none" stroke="#c9962b" strokeWidth="8" /><circle cx="50" cy="50" r="45" fill="none" stroke="#ffd166" strokeWidth="8" />
      <path d="M20 38c5-11 12-17 22-21" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.75" />
    </svg>
  );
}

/** 0 = scrapes, 1 = just right, 2 = too high. */
export type Gap = 0 | 1 | 2;
const RISE = [13, 0, -30];

function LaidLine({ gap }: { gap: Gap }) {
  if (gap === 1) {
    return <g className="pl-squish-line"><path d="M-10 158H112c6 0 6 14 0 14H-10z" fill="#c94d30" /><path d="M-10 154H110c8 0 8 15 0 15H-10z" fill="#ff7a59" /><path d="M-10 158H104" stroke="#ffc3b1" strokeWidth="3" /></g>;
  }
  if (gap === 0) {
    return (
      <g className="pl-squish-line">
        <path d="M-10 166H104v5H-10z" fill="#ff7a59" />
        <path d="M66 168c-1-10 6-14 10-7M82 168c0-14 10-17 13-6M50 168c0-6 5-9 8-3" fill="none" stroke="#ff7a59" strokeWidth="5" strokeLinecap="round" />
        <path className="pl-squish-wild" d="M118 160l16-9M120 168l22-2M116 153l9-13" stroke="#ffd166" strokeWidth="5" strokeLinecap="round" />
      </g>
    );
  }
  const d = "M104 130c2 18-8 32-22 30-12-2-9-19 2-16 12 4 2 22-14 21-16-1-14-19-3-18 12 2 4 20-14 19-16-1-17-17-5-17 13 1 3 18-16 17-12 0-22-6-42-4";
  return (
    <g className="pl-squish-line"><g className="pl-squish-wild" fill="none" strokeLinecap="round"><path d={d} stroke="#c94d30" strokeWidth="13" /><path d={d} stroke="#ff7a59" strokeWidth="9" /><path d={d} stroke="#ffc3b1" strokeWidth="2" transform="translate(-1 -2)" /></g></g>
  );
}

/** A round close-up from the side: nozzle, line, plate. */
export function SquishView({ gap, won = false, big = false }: { gap: Gap; won?: boolean; big?: boolean }) {
  return (
    <div className={`pl-squish ${big ? "is-big" : "is-inset"}`}>
      <svg viewBox="0 0 220 220" aria-hidden="true">
        <defs><clipPath id="pl-squish-glass"><circle cx="110" cy="110" r="100" /></clipPath></defs>
        <g clipPath="url(#pl-squish-glass)">
          <rect width="220" height="220" fill="#16244f" />
          <rect y="172" width="220" height="50" fill={INK.plate} /><rect y="172" width="220" height="7" fill={INK.plateLight} />
          <g className="pl-squish-plate" stroke={INK.plateDeep} strokeWidth="5" strokeLinecap="round">{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 24 - 4} 190l10 14`} />)}</g>
          <LaidLine key={gap} gap={gap} />
          <g className="pl-squish-head" style={{ transform: `translateY(${RISE[gap]}px)` }}>
            <rect x="62" y="-40" width="84" height="96" rx="10" fill={INK.metal} /><path d="M70 10h68M70 28h68" stroke={INK.metalMid} strokeWidth="8" strokeLinecap="round" />
            <rect x="72" y="52" width="64" height="34" rx="6" fill={INK.hot} />
            <path d="M74 86h60v26l-19 32v10H93v-10l-19-32z" fill={INK.brass} stroke={INK.brassDeep} strokeWidth="4" strokeLinejoin="round" />
            <path d="M96 118h16v36H96z" fill="#ff8c45" />
          </g>
        </g>
        <circle cx="110" cy="112" r="100" fill="none" stroke={won ? "#4da424" : "#c9962b"} strokeWidth="10" />
        <circle cx="110" cy="110" r="100" fill="none" stroke={won ? "#7bdc4a" : "#ffd166"} strokeWidth="9" />
      </svg>
    </div>
  );
}

/** Cold air over a plate. */
export function Flakes() {
  const flake = "M0-11V11M-9.5-5.5 9.5 5.5M-9.5 5.5 9.5-5.5M-4-10l4 4 4-4M-4 10l4-4 4 4";
  return (
    <span className="pl-flakes">
      <svg viewBox="0 0 120 50" aria-hidden="true" fill="none" stroke="#bcd7ff" strokeWidth="3" strokeLinecap="round">
        {[[20, 24], [62, 16], [100, 28]].map(([x, y]) => <g key={x}><path d={flake} transform={`translate(${x} ${y})`} /></g>)}
      </svg>
    </span>
  );
}

/** Honey on a spoon: warm it runs, cold it sticks. */
export function HoneySpoon({ warm }: { warm: boolean }) {
  return (
    <svg viewBox="0 0 160 230" aria-hidden="true">
      <path d="M150 12 104 56" stroke="#9aa7d3" strokeWidth="14" strokeLinecap="round" /><path d="M150 10 104 54" stroke="#d5ddf6" strokeWidth="10" strokeLinecap="round" />
      <ellipse cx="80" cy="72" rx="40" ry="24" fill="#9aa7d3" transform="rotate(-24 80 72)" /><ellipse cx="80" cy="69" rx="40" ry="23" fill="#d5ddf6" transform="rotate(-24 80 69)" />
      {warm ? (
        <>
          <ellipse className="pl-pool" cx="80" cy="214" rx="58" ry="12" fill="#e08a12" />
          <g className="pl-run" style={{ transformOrigin: "80px 78px" }}><path d="M58 76c10 8 14 14 15 34l2 104h10l2-104c1-20 5-26 15-34z" fill="#ffb52e" /><path d="M76 96v112" stroke="#ffe39a" strokeWidth="3" strokeLinecap="round" /></g>
          <ellipse cx="80" cy="66" rx="31" ry="15" fill="#ffc64d" transform="rotate(-24 80 66)" />
        </>
      ) : (
        <g className="pl-stiff">
          <path d="M48 74c-4-32 18-48 36-44 24 4 32 22 28 40-2 14-10 14-12 26-2 14-18 16-22 2-3-12-28-8-30-24z" fill="#d98a1a" stroke="#a5620b" strokeWidth="4" strokeLinejoin="round" />
          <path d="M60 58c2-10 10-16 20-16" fill="none" stroke="#ffd98a" strokeWidth="6" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

/** The same with plastic: a hot nozzle and a cold one. */
export function PlasticRun({ warm }: { warm: boolean }) {
  return (
    <svg viewBox="0 0 160 230" aria-hidden="true">
      {warm && <><ellipse className="pl-pool" cx="80" cy="214" rx="56" ry="12" fill="#c94d30" /><path className="pl-run" style={{ transformOrigin: "80px 112px" }} d="M73 108h14l-2 106H75z" fill="#ff7a59" /></>}
      {!warm && <path className="pl-stiff" d="M74 108h12l1 16 5 7-4 8-9 2-7-6 3-9z" fill="#c26a57" stroke="#8a4232" strokeWidth="4" strokeLinejoin="round" />}
      <svg x="26" y="-10" width="108" height="124"><NozzleArt heat={warm ? 1 : 0} /></svg>
    </svg>
  );
}
