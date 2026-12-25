// The patient: a little print with a face, drawn layer by layer, plus the loose
// bits of each fault, and the magnifier that shows the sore spot close up.
import { useId, useMemo, type ReactNode } from "react";
import { INK, type Plastic } from "../art2d/ink";
import { bend, cracksOf, focusOf, strandsOf, type Look } from "./doctorFaults";
import { LAYER, PATIENTS, type Patient, type PatientId } from "./doctorPatients";

interface PrintProps {
  look: Look;
  patient: PatientId;
  plastic: Plastic;
}

const round = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Thin sagging hairs across the open air. */
function Hairs({ patient, plastic }: { patient: Patient; plastic: Plastic }) {
  const [from, to, low, high] = patient.gap;
  const count = 9;
  return (
    <g {...round} stroke={plastic[2]} strokeWidth="1.1">
      {Array.from({ length: count }, (_, i) => {
        const y = -(low + ((high - low + 0.6) * (i + 0.4)) / count) * LAYER;
        const dip = 3 + ((i * 7) % 5) * 1.6;
        const slant = ((i * 5) % 7) - 3;
        return <path key={i} d={`M${from - 3} ${y}Q${(from + to) / 2 + slant * 3} ${y + dip * 1.7} ${to + 3} ${y + slant}`} />;
      })}
      <path d={`M${(from + to) / 2} ${-(low + 2) * LAYER}q-5 5-1 10M${from + 9} ${-high * LAYER + 6}q5 4 1 11`} />
      <circle cx={(from + to) / 2 + 6} cy={-((low + high) / 2) * LAYER} r="1.9" fill={plastic[2]} stroke="none" />
    </g>
  );
}

/** Dark cracks with a few strands still holding on. */
function Cracks({ patient, plastic }: { patient: Patient; plastic: Plastic }) {
  return (
    <g {...round} stroke={plastic[1]} strokeWidth="1.5">
      {cracksOf(patient).flatMap((row) => patient.rows[row].map(([from, to]) => {
        const at = (x: number, up: number, i: number) => bend("splits", patient, x, up, i).map((n, k) => (k ? -n : n).toFixed(1)).join(" ");
        return [0.24, 0.55, 0.8].map((t) => {
          const x = from + (to - from) * t;
          return <path key={`${row}-${from}-${t}`} d={`M${at(x, row * LAYER, row - 1)}L${at(x + 3, row * LAYER, row)}`} />;
        });
      }))}
    </g>
  );
}

const NOODLES = [
  "M8-3c14-1 20-2 26-9s14-3 10 4-16 5-13-4 16-12 25-5 6 14 17 14 12-15 23-15 9 13 20 13 14-8 26-7",
  "M22-3c20 0 30 0 40-1s20-11 29-7-1 13-9 7 5-17 16-13 10 14 23 13 14-1 27 0",
  "M44-9c-6-10 6-17 13-10s-2 16-9 10M112-7c2-13 17-13 16-3s-15 8-12-3 15-11 20-5",
  "M66-4c6-14 20-19 25-9s-8 14-12 5 8-18 20-13",
];

/** The first lines let go of the plate and roll up; the model is only a dream. */
function Noodles({ patient, plastic }: { patient: Patient; plastic: Plastic }) {
  const [colour, deep, shine] = plastic;
  return (
    <>
      <g {...round} stroke="#7f93cf" strokeWidth={LAYER} opacity="0.2">
        {strandsOf("healthy", idOf(patient)).map((d, i) => <path key={i} d={d} />)}
      </g>
      {NOODLES.map((d) => (
        <g key={d} {...round}>
          <path d={d} stroke={deep} strokeWidth="6.4" />
          <path d={d} stroke={colour} strokeWidth="4.6" />
          <path d={d} stroke={shine} strokeWidth="1.2" transform="translate(-.5 -1.2)" />
        </g>
      ))}
    </>
  );
}

const idOf = (patient: Patient) => (Object.keys(PATIENTS) as PatientId[]).find((id) => PATIENTS[id] === patient) ?? "tower";

/** Plastic ploughed aside by a nozzle that is too low: thin see-through skirts, curls and scratches. */
function Scrapes({ patient, plastic }: { patient: Patient; plastic: Plastic }) {
  const row = patient.rows[0];
  const [colour, , shine] = plastic;
  const ends: Array<[number, 1 | -1]> = [[row[0][0], -1], [row[row.length - 1][1], 1]];
  return (
    <>
      {ends.map(([x, side]) => (
        <g key={side} transform={`translate(${x} 0) scale(${side} 1)`} {...round}>
          <path d="M-2-.8 24-.8 29 .2H-2z" fill={shine} opacity="0.75" stroke="none" />
          <path d="M13-1.5q7 0 7-4.5t-4.5-3.5-1 4M21-1q5 0 5-3.5t-3.5-2.5M6-4q6-2 5-6.5" stroke={colour} strokeWidth="2" />
          <path d="M20 2.5h6M14 4.5h9M8 3h5" stroke="#5b6aa0" strokeWidth="1" />
        </g>
      ))}
      <path d={`M${ends[0][0] - 8}-1.6H${ends[1][0] + 8}M${ends[0][0] - 4}-3.8H${ends[1][0] + 4}`} {...round} stroke={shine} strokeWidth="1" strokeDasharray="8 3 2 4 5 3" />
    </>
  );
}

/** Echoes of the shaking, running down the wall. */
function Waves({ patient, plastic }: { patient: Patient; plastic: Plastic }) {
  return (
    <g {...round} stroke={plastic[1]} strokeWidth="1.9" opacity="0.75">
      {[8, 15].flatMap((inset) => [-1, 1].map((side) => {
        const points = patient.rows.flatMap((row, i) => {
          const edge = side < 0 ? row[0][0] : row[row.length - 1][1];
          const before = patient.rows[i - 1];
          const last = before && (side < 0 ? before[0][0] : before[before.length - 1][1]);
          const [x, y] = bend("ripples", patient, edge - side * inset, (i + 0.5) * LAYER, i);
          return [`${before && Math.abs(edge - last) < 9 ? "L" : "M"}${x.toFixed(1)} ${(-y).toFixed(1)}`];
        });
        return <path key={`${inset}${side}`} d={points.join("")} />;
      }))}
    </g>
  );
}

/** Spaghetti under an arm that had nothing to lie on. */
function Spaghetti({ patient, plastic }: { patient: Patient; plastic: Plastic }) {
  const [colour, deep] = plastic;
  return (
    <>
      {patient.arms.flatMap(({ from, to, low }) => [0.16, 0.34, 0.5, 0.68, 0.86].map((t, k) => {
        const x = from + (to - from) * t;
        const [, up] = bend("droop", patient, x, (low + 0.5) * LAYER, low);
        const tall = 13 + ((k * 7) % 4) * 5;
        const d = `M${x} ${-up}c${k % 2 ? 7 : -7} ${tall * 0.35} ${k % 2 ? -8 : 8} ${tall * 0.6} ${k % 2 ? 2 : -2} ${tall}q2 5 6 1`;
        return (
          <g key={`${from}-${t}`} {...round}>
            <path d={d} stroke={deep} strokeWidth="4" />
            <path d={d} stroke={colour} strokeWidth="2.6" />
          </g>
        );
      }))}
    </>
  );
}

/** Along the roof, layers below its top, size. */
const HOLES = [[0.3, 1, 5], [0.5, 2, 7.5], [0.7, 1, 5.5], [0.4, 3.4, 3.6], [0.62, 3.6, 4]];

/** Holes in a roof that lies on nothing: the dark inside shows. */
function Holes({ patient }: { patient: Patient }) {
  const solid = (x: number, i: number) => patient.rows[i]?.some(([a, b]) => x > a + 5 && x < b - 5);
  return (
    <g fill={INK.darker}>
      {patient.roofs.flatMap(([from, to, top]) => HOLES.map(([t, down, r]) => {
        const x = from + (to - from) * t;
        const i = top - Math.round(down);
        if (!solid(x, i)) return null;
        const [bx, by] = bend("sunken", patient, x, (i + 0.5) * LAYER, i);
        return <ellipse key={`${from}-${t}`} cx={bx} cy={-by} rx={r * (to - from > 60 ? 1 : 0.7)} ry={r * 0.5} />;
      }))}
    </g>
  );
}

function Extras({ look, patient, plastic }: { look: Look; patient: Patient; plastic: Plastic }): ReactNode {
  switch (look) {
    case "strings": return <Hairs patient={patient} plastic={plastic} />;
    case "splits": return <Cracks patient={patient} plastic={plastic} />;
    case "loose": return <Noodles patient={patient} plastic={plastic} />;
    case "squashed": return <Scrapes patient={patient} plastic={plastic} />;
    case "ripples": return <Waves patient={patient} plastic={plastic} />;
    case "droop": return <Spaghetti patient={patient} plastic={plastic} />;
    case "sunken": return <Holes patient={patient} />;
    default: return null;
  }
}

function Face({ look, patient }: { look: Look; patient: Patient }) {
  const [x, up, size] = patient.face;
  const row = Math.floor(up / LAYER);
  const [fx, fy] = look === "loose" ? [x, up] : bend(look, patient, x, up, row);
  const well = look === "healthy";
  return (
    <g className={`pl-doc-face ${well ? "is-well" : ""}`} transform={`translate(${fx.toFixed(1)} ${(-fy).toFixed(1)}) scale(${size})`} opacity={look === "loose" ? 0.55 : 1}>
      <g className="pl-doc-eyes">
        <ellipse cx="-11" cy="-3" rx="6" ry="6.8" fill="#fff" />
        <ellipse cx="11" cy="-3" rx="6" ry="6.8" fill="#fff" />
        <circle cx="-10.5" cy={well ? -3.5 : -1} r="3.2" fill="#1a2145" />
        <circle cx="11.5" cy={well ? -3.5 : -1} r="3.2" fill="#1a2145" />
      </g>
      {well
        ? <path d="M-7 6q7 8 14 0z" fill="#5a1f2c" stroke="#1a2145" strokeWidth="2" strokeLinejoin="round" />
        : <path d="M-6 10q6-6 12 0" {...round} stroke="#1a2145" strokeWidth="2.4" />}
      {!well && <path d="M-18-12l9-3M18-12l-9-3" {...round} stroke="#1a2145" strokeWidth="2.2" />}
      {well && <path d="M-19 4h.01M19 4h.01" {...round} stroke="#ff9fb4" strokeWidth="6" opacity="0.8" />}
    </g>
  );
}

/** The print itself: plate level at y = 0, x 0..160. */
export function PatientPrint({ look, patient: id, plastic, face = true }: PrintProps & { face?: boolean }) {
  const strands = useMemo(() => strandsOf(look, id), [look, id]);
  const patient = PATIENTS[id];
  const [colour, deep, shine] = plastic;
  return (
    <g>
      {strands.map((d, i) => (
        <g key={i} {...round}>
          <path d={d} stroke={deep} strokeWidth={LAYER + 0.7} />
          <path d={d} stroke={colour} strokeWidth={LAYER - 1.2} transform="translate(0 -.5)" />
        </g>
      ))}
      <path d={strands.filter((_, i) => i % 4 === 2).join("")} {...round} stroke={shine} strokeWidth="1" opacity="0.5" transform="translate(0 -1.4)" />
      <Extras look={look} patient={patient} plastic={plastic} />
      {face && <Face look={look} patient={patient} />}
    </g>
  );
}

/** The heated plate the patient stands on. */
export function DoctorPlate() {
  return (
    <>
      <rect x="6" y="9" width="148" height="4" rx="2" fill={INK.hot} />
      <rect x="-6" y="0" width="172" height="10" rx="5" fill={INK.metalDeep} />
      <rect x="-6" y="0" width="172" height="6.5" rx="3.2" fill={INK.metal} />
    </>
  );
}

const LENS = { x: 226, y: -74, r: 50 };
const ZOOM = 2.7;

/** A magnifier with the sore spot in it. */
export function Lens(props: PrintProps) {
  const id = `pl-lens-${useId().replace(/[^a-z0-9]/gi, "")}`;
  const [fx, fy] = focusOf(props.look, props.patient);
  const { x, y, r } = LENS;
  const small = r / ZOOM;
  const away = Math.hypot(x - fx, y + fy);
  const [ux, uy] = [(x - fx) / away, (y + fy) / away];
  return (
    <g className="pl-doc-lens">
      <defs><clipPath id={id}><circle cx={x} cy={y} r={r} /></clipPath></defs>
      <circle cx={fx} cy={-fy} r={small} fill="none" stroke={INK.glow} strokeWidth="2.6" strokeDasharray="5 4" />
      <path d={`M${fx + ux * small} ${-fy + uy * small}L${x - ux * r} ${y - uy * r}`} stroke={INK.glow} strokeWidth="2.6" strokeDasharray="5 4" />
      <path d={`M${x + r * 0.7} ${y + r * 0.7}l19 21`} stroke={INK.hotDeep} strokeWidth="14" strokeLinecap="round" />
      <path d={`M${x + r * 0.7} ${y + r * 0.7}l18 19`} stroke={INK.hot} strokeWidth="9" strokeLinecap="round" />
      <circle cx={x} cy={y} r={r + 1} fill="#0e1838" />
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${x} ${y}) scale(${ZOOM}) translate(${-fx} ${fy})`}>
          <DoctorPlate />
          <PatientPrint {...props} face={false} />
        </g>
      </g>
      <circle cx={x} cy={y} r={r + 1} fill="none" stroke={INK.metalDeep} strokeWidth="9" />
      <circle cx={x} cy={y} r={r + 1} fill="none" stroke={INK.metal} strokeWidth="5" />
      <path d={`M${x - 34} ${y - 18}a39 39 0 0 1 17-18`} {...round} stroke="#fff" strokeWidth="5" opacity="0.55" />
    </g>
  );
}

/** Helper posts under the arms: part of the cure for a drooping print. */
export function PatientPosts({ patient: id }: { patient: PatientId }) {
  const patient = PATIENTS[id];
  return (
    <g {...round} stroke={INK.post} strokeWidth="2.2">
      {patient.arms.flatMap(({ from, to, low }) => [0.2, 0.5, 0.8].map((t) => {
        const x = from + (to - from) * t;
        let floor = low;
        while (floor > 0 && !patient.rows[floor - 1].some(([a, b]) => x > a && x < b)) floor--;
        const [top, foot] = [-low * LAYER, -floor * LAYER];
        const steps = Math.max(2, Math.round((foot - top) / 9));
        const zigzag = Array.from({ length: steps + 1 }, (_, k) => `${x + (k % 2 ? 2.6 : -2.6)} ${(top + ((foot - top) * k) / steps).toFixed(1)}`);
        return <path key={`${from}-${t}`} d={`M${zigzag.join("L")}`} />;
      }))}
    </g>
  );
}

