// The back of a memory card. The pattern says which language is being played:
// a glazed Levantine tile (eight-pointed stars and crosses) for Arabic, a
// French enamel plaque (white rim, rivets, little lilies, a gloss) for French.
// Pogo peeks out of the middle. Phrase cards are violet with a speech bubble,
// meaning cards are rose with a little picture frame, so the child can look
// for one of each before turning anything over.
import { useId } from "react";
import type { LangCode, MemoryCard } from "../../../engine/lang/types";
import { STAR, type PairLink } from "./sparks";

const INK = "#16123a";

interface Glaze { base: string; deep: string; pale: string; spot: string }
const GLAZE: Record<MemoryCard["side"], Glaze> = {
  phrase: { base: "#6a4be0", deep: "#3f27a8", pale: "#e9e2ff", spot: "#ffd166" },
  meaning: { base: "#d9559a", deep: "#962866", pale: "#ffe3f0", spot: "#ffd166" },
};

/** One 34×34 tile: an eight-pointed star in the middle, quarter stars at the corners. */
function LevantTile({ id, g }: { id: string; g: Glaze }) {
  const star = "M0 -12 L3.5 -8.5 L8.5 -8.5 L8.5 -3.5 L12 0 L8.5 3.5 L8.5 8.5 L3.5 8.5 L0 12 L-3.5 8.5 L-8.5 8.5 L-8.5 3.5 L-12 0 L-8.5 -3.5 L-8.5 -8.5 L-3.5 -8.5 Z";
  return (
    <pattern id={id} width="34" height="34" patternUnits="userSpaceOnUse" x="-1" y="11">
      <rect width="34" height="34" fill={g.base} />
      {[[0, 0], [34, 0], [0, 34], [34, 34]].map(([x, y]) => (
        <path key={`${x}-${y}`} d={star} transform={`translate(${x} ${y})`} fill={g.deep} stroke={g.pale} strokeWidth="1.3" />
      ))}
      <path d={star} transform="translate(17 17)" fill={g.pale} />
      <circle cx="17" cy="17" r="5.4" fill={g.base} />
      <path d={STAR} transform="translate(17 17) scale(0.8)" fill={g.spot} />
      <path d="M17 0 v5 M17 29 v5 M0 17 h5 M29 17 h5" stroke={g.pale} strokeWidth="1.3" />
    </pattern>
  );
}

/** Small lilies on enamel, every other row shifted. */
function EnamelLilies({ id, g }: { id: string; g: Glaze }) {
  const lily = "M0 -7 C3 -4 3 -1 1 1.5 C4 -2 7 -1 6 2 C5.4 4 3 3.6 2.6 2.4 L1.6 3.2 L2.4 6.5 L0 5.2 L-2.4 6.5 L-1.6 3.2 L-2.6 2.4 C-3 3.6 -5.4 4 -6 2 C-7 -1 -4 -2 -1 1.5 C-3 -1 -3 -4 0 -7 Z";
  return (
    <pattern id={id} width="26" height="30" patternUnits="userSpaceOnUse" x="11" y="4">
      <rect width="26" height="30" fill={g.base} />
      <path d={lily} transform="translate(13 8)" fill={g.pale} opacity="0.75" />
      <path d={lily} transform="translate(0 23)" fill={g.pale} opacity="0.75" />
      <path d={lily} transform="translate(26 23)" fill={g.pale} opacity="0.75" />
    </pattern>
  );
}

function Badge({ side }: { side: MemoryCard["side"] }) {
  if (side === "phrase") {
    return (
      <g transform="translate(50 97)">
        <path d="M-14 -9 h28 a5 5 0 0 1 5 5 v10 a5 5 0 0 1 -5 5 h-16 l-7 6 v-6 h-5 a5 5 0 0 1 -5 -5 v-10 a5 5 0 0 1 5 -5 z" fill="#fff" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="-7" cy="1" r="2.2" fill="#5b3fd6" /><circle cx="0" cy="1" r="2.2" fill="#5b3fd6" /><circle cx="7" cy="1" r="2.2" fill="#5b3fd6" />
      </g>
    );
  }
  return (
    <g transform="translate(50 97)">
      <rect x="-16" y="-10" width="32" height="22" rx="4" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <circle cx="7" cy="-3" r="3" fill="#ffb84d" />
      <path d="M-12 9 l7 -10 l6 6 l3 -3 l7 7 z" fill="#c2407f" />
    </g>
  );
}

function Peek() {
  return (
    <g>
      <path d="M50 42 C49 32 53 24 60 20" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <circle cx="61" cy="18" r="9" fill="#ffd166" opacity="0.4" />
      <circle cx="61" cy="18" r="5.5" fill="#ffd166" stroke={INK} strokeWidth="2" />
      <path d="M27 50 L18 36 L34 44 Z M73 50 L82 36 L66 44 Z" fill="#8b6cff" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <ellipse cx="50" cy="61" rx="25" ry="22" fill="#8b6cff" stroke={INK} strokeWidth="3" />
      <ellipse cx="50" cy="67" rx="15" ry="11" fill="#b9a6ff" opacity="0.55" />
      <path d="M33 50 Q38 43 46 42" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
      {[41, 59].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="57" rx="6" ry="7" fill="#fff" />
          <circle cx={x + 1} cy="58.5" r="3.4" fill="#24104f" />
          <circle cx={x + 2.2} cy="57" r="1.1" fill="#fff" />
        </g>
      ))}
      <path d="M43 69 Q50 75 57 69" fill="none" stroke="#3d1463" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="34" cy="67" rx="3.5" ry="2" fill="#ff7fa8" opacity="0.7" />
      <ellipse cx="66" cy="67" rx="3.5" ry="2" fill="#ff7fa8" opacity="0.7" />
    </g>
  );
}

export function MemoryBack({ side, lang }: { side: MemoryCard["side"]; lang: LangCode }) {
  const id = `mb${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const g = GLAZE[side];
  return (
    <>
      <svg className="lxm-back-tile" viewBox="0 0 100 124" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <defs>{lang === "ar" ? <LevantTile id={id} g={g} /> : <EnamelLilies id={id} g={g} />}</defs>
        <rect x="-60" y="-60" width="220" height="244" fill={`url(#${id})`} />
      </svg>
      <span className={`lxm-back-rim is-${lang}`} aria-hidden="true">{lang === "fr" && <><i /><i /><i /><i /></>}</span>
      <svg className="lxm-back-art" viewBox="0 0 100 124" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
        <ellipse cx="50" cy="66" rx="42" ry="46" fill={g.deep} stroke={g.pale} strokeWidth="3" />
        <Peek />
        <Badge side={side} />
      </svg>
    </>
  );
}

/** A burst of drawn stars for a found pair (pure CSS motion). */
export function Sparkle() {
  return (
    <span className="lxm-sparkle" aria-hidden="true">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <svg key={i} viewBox="-8 -8 16 16" style={{ "--k": i } as React.CSSProperties}>
          <path d={STAR} fill={i % 2 ? "#fff3c4" : "#ffd166"} />
        </svg>
      ))}
    </span>
  );
}

/** A spark runs from the first card to the second and leaves a thread of light. */
export function LinkSpark({ link }: { link: PairLink }) {
  const { x1, y1, x2, y2 } = link;
  const far = Math.hypot(x2 - x1, y2 - y1) || 1;
  // Bow the line to one side, upwards, so it never runs flat along a row.
  const lift = Math.min(60, far * 0.28);
  const up = x2 >= x1 ? 1 : -1;
  const mx = (x1 + x2) / 2 + (up * (y2 - y1) * lift) / far;
  const my = (y1 + y2) / 2 - (up * (x2 - x1) * lift) / far;
  const d = `M${x1} ${y1} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2} ${y2}`;
  return (
    <span className="lxm-link" aria-hidden="true">
      <svg width="100%" height="100%">
        <path d={d} pathLength={1} className="is-glow" />
        <path d={d} pathLength={1} />
      </svg>
      <i style={{ offsetPath: `path("${d}")` }}><svg viewBox="-8 -8 16 16"><path d={STAR} fill="#fff3c4" stroke="#c9962b" strokeWidth="1" /></svg></i>
    </span>
  );
}
