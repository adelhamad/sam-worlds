// The little stage behind Pogo on the opening slides: Teta's kitchen (or a
// French one), a café, the street, a playground. Drawn on 400×150, floor at
// y≈128; the frame keeps the bottom right corner and crops the top or the left, so
// what matters sits right of x≈130 and below y≈35. Pogo stands on the left and
// his bubble covers the middle.
import type { ReactNode } from "react";
import type { LangCode } from "../../../engine/lang/types";
import type { Place } from "./meetPlace";
import "./meet-scene.css";

const INK = "#16123a";
const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

function Steam({ x, y }: { x: number; y: number }) {
  return (
    <g className="lx-steam" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round">
      <path d={`M${x} ${y} q-5 -7 0 -13 t0 -13`} />
      <path d={`M${x + 9} ${y} q5 -7 0 -13 t0 -13`} />
    </g>
  );
}

/** A row of glazed tiles above the counter. */
function Tiles({ lang }: { lang: LangCode }) {
  const step = 25;
  const glaze = lang === "ar" ? "#5fb0a5" : "#6f9be8";
  return (
    <g>
      {Array.from({ length: 16 }, (_, i) => (
        <g key={i} transform={`translate(${i * step} 78)`}>
          <rect width={step} height={step} fill={i % 2 ? "#fff6e2" : glaze} stroke={INK} strokeOpacity="0.35" strokeWidth="1.5" />
          {lang === "ar"
            ? <path d="M12.5 4 L15.5 9.5 L21 12.5 L15.5 15.5 L12.5 21 L9.5 15.5 L4 12.5 L9.5 9.5 Z" fill={i % 2 ? "#e08a4c" : "#fff6e2"} />
            : <circle cx="12.5" cy="12.5" r="4.5" fill={i % 2 ? "#6f9be8" : "#fff6e2"} />}
        </g>
      ))}
    </g>
  );
}

function Kitchen({ lang }: { lang: LangCode }) {
  const ar = lang === "ar";
  return (
    <>
      <rect width="400" height="150" fill={ar ? "#ffd9a0" : "#cfe2fb"} />
      <Tiles lang={lang} />
      {/* the window: an arch with a lemon tree, or blue shutters */}
      {ar
        ? (
          <g {...line}>
            <path d="M330 74 V44 a24 24 0 0 1 48 0 V74 Z" fill="#8fd6ff" />
            <circle cx="356" cy="58" r="15" fill="#58b368" />
            <circle cx="350" cy="56" r="4" fill="#ffd94d" strokeWidth="2" /><circle cx="361" cy="63" r="4" fill="#ffd94d" strokeWidth="2" />
            <path d="M325 75 H383" strokeWidth="6" />
          </g>
        )
        : (
          <g {...line}>
            <rect x="332" y="26" width="44" height="46" fill="#a8e0ff" />
            <path d="M354 26 V72 M332 48 H376" />
            <rect x="314" y="24" width="17" height="50" rx="2" fill="#4f7fe0" /><rect x="377" y="24" width="17" height="50" rx="2" fill="#4f7fe0" />
            <path d="M318 36 h9 M318 46 h9 M318 56 h9 M381 36 h9 M381 46 h9 M381 56 h9" strokeWidth="2" />
          </g>
        )}
      {/* a shelf with jars */}
      <g {...line}>
        <path d="M112 68 H228" stroke="#8a5530" strokeWidth="7" />
        <rect x="124" y="42" width="20" height="23" rx="5" fill="#7ea84a" /><rect x="152" y="46" width="18" height="19" rx="5" fill="#f08a5d" /><rect x="179" y="40" width="20" height="25" rx="5" fill="#f7e3a1" />
        <path d="M124 45 h20 M152 49 h18 M179 43 h20" strokeWidth="5" stroke="#8a5530" />
      </g>
      {/* the counter */}
      <rect x="-4" y="103" width="408" height="52" fill="#b9743f" {...line} />
      <rect x="-4" y="103" width="408" height="11" fill="#e6a565" {...line} />
      {ar ? <CoffeePot /> : <Copper />}
    </>
  );
}

function CoffeePot() {
  return (
    <g>
      <Steam x={352} y={70} />
      <g {...line}>
        <path d="M343 78 h26 l5 25 h-36 Z" fill="#d98a3d" />
        <path d="M371 84 L394 72" strokeWidth="6" /><path d="M343 78 l-7 -3" />
        <path d="M347 85 l-2 13" stroke="#ffd9a0" />
        <path d="M290 92 h20 l-3 12 h-14 Z" fill="#fff" /><path d="M310 95 q8 1 0 7" fill="none" />
      </g>
    </g>
  );
}

function Copper() {
  return (
    <g>
      <Steam x={346} y={72} />
      <g {...line}>
        <path d="M332 82 h38 v14 q0 7 -7 7 h-24 q-7 0 -7 -7 Z" fill="#e08a4c" /><path d="M328 82 h46" strokeWidth="5" /><path d="M351 82 v-5" />
        <path d="M276 100 q-6 -8 4 -11 l34 -9 q10 0 7 9 l-34 12 Z" fill="#e9b266" /><path d="M286 91 l5 7 M298 88 l5 7 M309 85 l4 6" strokeWidth="2.5" />
      </g>
    </g>
  );
}

function Cafe({ lang }: { lang: LangCode }) {
  const stripe = lang === "ar" ? "#4fae8b" : "#e85d6c";
  return (
    <>
      <rect width="400" height="150" fill="#ffe2b0" />
      <g {...line}>
        <rect x="96" y="56" width="150" height="60" rx="4" fill="#9fdcff" /><path d="M171 56 V116" />
        <path d="M108 74 l14 -14 M112 88 l26 -27" stroke="#fff" strokeWidth="4" opacity="0.8" />
        <rect x="262" y="52" width="46" height="78" rx="4" fill="#8a5530" /><rect x="270" y="60" width="30" height="34" rx="3" fill="#9fdcff" /><circle cx="300" cy="104" r="3" fill="#ffd166" strokeWidth="2" />
      </g>
      {/* the awning */}
      <g {...line}>
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M${i * 34 - 4} 28 h34 v20 a17 11 0 0 1 -34 0 Z`} fill={i % 2 ? "#fff6e2" : stripe} strokeWidth="2.5" />
        ))}
        <path d="M-4 28 H404" strokeWidth="5" />
      </g>
      <rect x="-4" y="126" width="408" height="30" fill="#cfa77a" {...line} />
      {/* a table with a cup and a croissant */}
      <Steam x={345} y={76} />
      <g {...line}>
        <path d="M352 104 V138 M336 142 H368" strokeWidth="6" />
        <ellipse cx="352" cy="102" rx="38" ry="7" fill="#fff" />
        <path d="M338 82 h24 l-3 16 h-18 Z" fill={stripe} /><path d="M362 86 q10 1 -1 9" fill="none" />
        <path d="M368 98 q2 -10 12 -8 q6 3 2 9 Z" fill="#e9a24e" />
      </g>
    </>
  );
}

function Cloud({ x, y, slow = false }: { x: number; y: number; slow?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className={`lx-cloud ${slow ? "is-slow" : ""}`} d="M0 14 a9 9 0 0 1 8 -13 a13 13 0 0 1 24 1 a8 8 0 0 1 6 12 Z" fill="#fff" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    </g>
  );
}

/** One house: stone with arches in the Levant, a grey mansard roof in France. */
function House({ x, w, h, wall, lang }: { x: number; w: number; h: number; wall: string; lang: LangCode }) {
  const top = 128 - h;
  const mid = x + w / 2;
  return (
    <g {...line}>
      <rect x={x} y={top} width={w} height={h} fill={wall} />
      {lang === "ar"
        ? <><path d={`M${x - 3} ${top} h${w + 6}`} strokeWidth="6" /><path d={`M${mid - 9} 128 v-20 a9 9 0 0 1 18 0 v20 Z`} fill="#3f8f8a" /></>
        : <><path d={`M${x - 3} ${top} l8 -17 h${w - 10} l8 17 Z`} fill="#6b7aa8" /><path d={`M${mid - 9} 128 v-26 h18 v26 Z`} fill="#4f7fe0" /></>}
      {h > 58 && [mid - 13, mid + 13].map((cx) => (
        <path key={cx} d={lang === "ar" ? `M${cx - 6} ${top + 25} v-8 a6 6 0 0 1 12 0 v8 Z` : `M${cx - 6} ${top + 26} v-16 h12 v16 Z`} fill="#ffe9a8" strokeWidth="2.5" />
      ))}
    </g>
  );
}

function Street({ lang }: { lang: LangCode }) {
  const ar = lang === "ar";
  const walls = ar ? ["#f2cf9a", "#eab98a", "#f7dfb8", "#e8c08c"] : ["#ffe9c9", "#f9cfc0", "#fdf1dc", "#d9e4f7"];
  return (
    <>
      <rect width="400" height="150" fill="#8fd6ff" />
      <circle cx="196" cy="44" r="15" fill="#ffd94d" {...line} />
      <Cloud x={238} y={38} /><Cloud x={104} y={36} slow />
      <House x={96} w={56} h={66} wall={walls[0]} lang={lang} /><House x={152} w={50} h={50} wall={walls[1]} lang={lang} />
      <House x={240} w={58} h={70} wall={walls[2]} lang={lang} /><House x={338} w={58} h={76} wall={walls[3]} lang={lang} />
      {ar
        ? <g {...line}><path d="M318 128 V116" strokeWidth="6" /><path d="M318 52 C331 78 331 104 318 118 C305 104 305 78 318 52 Z" fill="#3f9a5f" /></g>
        : <g {...line}><path d="M318 130 V72" strokeWidth="5" /><path d="M309 72 l3 -16 h12 l3 16 Z" fill="#ffe27a" /><path d="M308 56 h20" strokeWidth="5" /></g>}
      <rect x="-4" y="128" width="408" height="28" fill="#b8a99a" {...line} />
      <path d="M10 140 h26 M70 143 h30 M140 139 h22 M206 143 h32 M282 139 h26 M346 143 h30" stroke={INK} strokeOpacity="0.3" strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

function Playground() {
  return (
    <>
      <rect width="400" height="150" fill="#9be0ff" />
      <Cloud x={120} y={38} /><Cloud x={214} y={46} slow />
      <path d="M-10 128 Q80 74 190 110 T410 96 V156 H-10 Z" fill="#8fd672" {...line} />
      <path d="M-10 126 H410 V156 H-10 Z" fill="#63b957" {...line} />
      {/* the slide */}
      <g {...line}>
        <path d="M118 130 V72 M140 130 V72 M118 86 h22 M118 100 h22 M118 114 h22" strokeWidth="4" fill="none" />
        <path d="M112 72 h32 C166 78 170 122 204 126 v7 C160 132 154 92 138 84 h-26 Z" fill="#ffb84d" />
      </g>
      {/* the swing really swings */}
      <g {...line}>
        <path d="M284 132 L300 48 L316 132 M356 132 L372 48 L388 132" fill="none" strokeWidth="5" stroke="#d24f6f" />
        <path d="M296 50 H376" strokeWidth="7" stroke="#d24f6f" />
        <g className="lx-swing"><path d="M325 52 V104 M347 52 V104" fill="none" strokeWidth="2.5" /><rect x="319" y="103" width="34" height="8" rx="3" fill="#ffd166" /></g>
      </g>
    </>
  );
}

const SCENES: Record<Place, (props: { lang: LangCode }) => ReactNode> = { kitchen: Kitchen, cafe: Cafe, street: Street, playground: Playground };

/** The stage; `children` (Pogo and his bubble) stand in front. */
export function MeetScene({ place, lang, children }: { place: Place; lang: LangCode; children: ReactNode }) {
  const Scene = SCENES[place];
  return (
    <div className="lx-stage" data-place={place}>
      <svg className="lx-stage-art" viewBox="0 0 400 150" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">
        <Scene lang={lang} />
      </svg>
      {children}
    </div>
  );
}
