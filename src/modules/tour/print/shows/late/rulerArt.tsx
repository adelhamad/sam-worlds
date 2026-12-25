// Drawn rulers and toys of the film "ruler". Every mark is a real millimetre
// of the picture it lies in.
import type { StageBox } from "../kit/StageCanvas";
import { markX } from "./tools";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const tall = (mm: number): number => {
  if (mm % 10 === 0) return 1;
  return mm % 5 === 0 ? 0.74 : 0.5;
};

/** A ruler that lies down, seen from very near or from far away. `per` = pixels per mm; `lit` steps are gold. */
export function LyingRuler({ w, per, high, lit, upTo }: { w: number; per: number; high: number; lit: number; upTo: number }) {
  const x0 = markX(w, per, 0);
  const mark = high * 0.52;
  const size = Math.min(high * 0.3, per * 6);
  return (
    <svg className="pl-lt-ruler" viewBox={`0 0 ${w} ${high}`} style={{ height: high }} aria-hidden="true">
      <rect x={x0 - per * 0.9 - 6} y="0" width={(upTo + 1.8) * per + 12} height={high - 8} rx="12" fill="#c99632" />
      <rect x={x0 - per * 0.9 - 6} y="0" width={(upTo + 1.8) * per + 12} height={high - 15} rx="12" fill="#ffd98a" />
      {range(Math.min(upTo, Math.ceil(lit))).map((i) => <rect key={i} className="pl-lt-mm" x={x0 + i * per + 1} y="0" width={per - 2} height={mark * 0.5} rx={Math.min(6, per / 5)} fill={i % 2 ? "#ff9f43" : "#ff7a59"} />)}
      {range(upTo + 1).map((mm) => <path key={mm} d={`M${x0 + mm * per} 0v${mark * tall(mm)}`} stroke="#5b3a08" strokeWidth={Math.max(1.4, Math.min(5, per * 0.12))} strokeLinecap="round" />)}
      {range(Math.floor(upTo / 10) + 1).map((cm) => <text key={cm} x={x0 + cm * 10 * per} y={mark + size * 0.95} fontSize={size} textAnchor="middle" fontWeight="900" fill="#5b3a08">{cm * 10}</text>)}
    </svg>
  );
}

/** A ruler that stands on the plate beside the piece (front view). */
export function StandingRuler({ box, x, top, now }: { box: StageBox; x: number; top: number; now?: number }) {
  const at = (dx: number, z: number) => box.at([x + dx, 0, z], "front");
  const [a, b] = [at(-9, top + 2), at(0, -0.5)];
  return (
    <g>
      <rect x={a.x} y={a.y} width={b.x - a.x} height={b.y - a.y + 5} rx="9" fill="#c99632" />
      <rect x={a.x} y={a.y} width={b.x - a.x} height={b.y - a.y} rx="9" fill="#ffd98a" />
      {now !== undefined && <rect x={at(-3.4, 0).x} y={at(0, now).y} width={b.x - at(-3.4, 0).x} height={b.y - at(0, now).y} rx="3" fill="#ff9f43" />}
      {range(top + 1).map((mm) => {
        const { x: right, y } = at(0, mm);
        return <path key={mm} d={`M${right} ${y}h${(a.x - b.x) * 0.42 * tall(mm)}`} stroke="#5b3a08" strokeWidth={mm % 10 ? 1.4 : 2.6} strokeLinecap="round" />;
      })}
      {range(Math.floor(top / 10) + 1).slice(1).map((ten) => {
        const { x: left, y } = at(-6.6, ten * 10);
        return <text key={ten} x={left} y={y} dy="0.35em" fontSize={(b.x - a.x) * 0.36} textAnchor="middle" fontWeight="900" fill="#5b3a08">{ten * 10}</text>;
      })}
    </g>
  );
}

const INK = { stroke: "#22315f", strokeWidth: 1.6, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Its legs trot along when it walks. Faces right; stands on y = 0 of its box. */
export function AntArt({ className = "" }: { className?: string }) {
  return (
    <svg className={`pl-lt-ant ${className}`} viewBox="0 0 60 36" aria-hidden="true">
      <path className="is-legs" d="M20 22l-7 12M27 23l-1 12M33 22l7 12M16 20L6 30M36 20l10 11" fill="none" stroke="#22315f" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="14" cy="17" rx="12" ry="9" fill="#ff7a59" {...INK} strokeWidth="2.4" /><circle cx="29" cy="18" r="6.500" fill="#ff7a59" {...INK} strokeWidth="2.4" />
      <circle cx="43" cy="14" r="9.500" fill="#ff7a59" {...INK} strokeWidth="2.4" /><path d="M46 6q2-6 8-5M41 5q0-4 4-5" fill="none" stroke="#22315f" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="47" cy="13" r="2.300" fill="#22315f" /><path d="M46 19q3 1 4-1" fill="none" stroke="#22315f" strokeWidth="1.800" strokeLinecap="round" />
    </svg>
  );
}

export function HouseArt() {
  return (
    <svg className="pl-lt-house" viewBox="0 0 60 60" aria-hidden="true">
      <path d="M10 28h40v30H10z" fill="#fff8ea" {...INK} strokeWidth="2.6" /><path d="M4 30L30 6l26 24z" fill="#ff7a59" {...INK} strokeWidth="2.6" />
      <path d="M25 58V42h11v16z" fill="#8b6cff" {...INK} strokeWidth="2.2" /><path d="M14 36h8v8h-8zM39 36h8v8h-8z" fill="#ffd166" {...INK} strokeWidth="2" />
    </svg>
  );
}

/** Toys in millimetres: every drawing is as wide as it says, standing on y = 0. */
export function ToyArt({ toy }: { toy: "brick" | "car" | "bear" }) {
  if (toy === "brick") {
    return (
      <g>{[2, 10, 18, 26].map((x) => <rect key={x} x={x - 1} y="-22.500" width="5" height="6" rx="1.200" fill="#ff8f73" {...INK} />)}
        <rect x="0.800" y="-19" width="30.400" height="18.200" rx="1.600" fill="#ff7a59" {...INK} /><path d="M4-15h20" stroke="#ffc0ae" strokeWidth="1.800" strokeLinecap="round" /></g>
    );
  }
  if (toy === "car") {
    return (
      <g><path d="M2-8c-2-9 4-12 14-13 6-10 12-13 22-13 12 0 17 5 23 13 9 1 13 4 13 13z" fill="#6ea8ff" {...INK} />
        <path d="M22-21c4-7 8-9 14-9v9zM40-30c8 0 11 3 15 9H40z" fill="#dff0ff" {...INK} /><path d="M1-10h73" stroke="#3f76cf" strokeWidth="2.400" />
        {[18, 57].map((x) => <g key={x}><circle cx={x} cy="-7.500" r="7.200" fill="#22315f" /><circle cx={x} cy="-7.500" r="3" fill="#d5ddf6" /></g>)}<circle cx="71.500" cy="-15" r="2" fill="#ffd166" /></g>
    );
  }
  return (
    <g fill="#c98a4b" {...INK}><circle cx="16" cy="-62" r="8" /><circle cx="44" cy="-62" r="8" /><ellipse cx="8" cy="-26" rx="7.200" ry="11" transform="rotate(24 8 -26)" /><ellipse cx="52" cy="-26" rx="7.200" ry="11" transform="rotate(-24 52 -26)" />
      <ellipse cx="30" cy="-20" rx="20" ry="19" /><ellipse cx="30" cy="-18" rx="12" ry="12" fill="#f3d3a6" stroke="none" /><ellipse cx="14" cy="-7" rx="10" ry="6.500" /><ellipse cx="46" cy="-7" rx="10" ry="6.500" />
      <circle cx="30" cy="-49" r="19" /><ellipse cx="30" cy="-43" rx="8.500" ry="6.500" fill="#f3d3a6" stroke="none" /><circle cx="22" cy="-53" r="2.200" fill="#22315f" stroke="none" /><circle cx="38" cy="-53" r="2.200" fill="#22315f" stroke="none" />
      <ellipse cx="30" cy="-46" rx="3" ry="2.200" fill="#22315f" stroke="none" /><path d="M26-41q4 3 8 0" fill="none" /></g>
  );
}
