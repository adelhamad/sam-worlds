// The things on the dig mat, drawn to lie exactly from x = 0 to x = w, centred on y = 0.
import type { ReactNode } from "react";
import type { MeasureItem } from "../../../../engine/mech/fossil-measure";
import { DinoShadow } from "./DinoShadow";

const INK = "#16123a";
/** Half the outline: shapes stay this far inside so the ink ends on the line. */
const O = 4;

interface Look { fill: string; shade: string; shine: string }
const BONE: Look = { fill: "#fff1d2", shade: "#e2c08c", shine: "#ffffff" };
const TONES: Record<string, Look> = {
  red: { fill: "#ff6f61", shade: "#cf3f3f", shine: "#ffc2b8" },
  blue: { fill: "#6fa3ff", shade: "#3c68cf", shine: "#cfe0ff" },
};

/** A silhouette with a soft shadow, a thick ink outline and its colour; details go on top. */
function Toy({ shape, look, children }: { shape: ReactNode; look: Look; children?: ReactNode }) {
  return (
    <>
      <g transform="translate(3 9)" fill="#3a1c10" stroke="#3a1c10" strokeWidth={O * 2} strokeLinejoin="round" opacity="0.32">{shape}</g>
      <g fill={INK} stroke={INK} strokeWidth={O * 2} strokeLinejoin="round">{shape}</g>
      <g fill={look.fill}>{shape}</g>
      {children}
    </>
  );
}

const bone = (w: number, h: number, look: Look, part?: MeasureItem["part"]) => {
  // The pieces of one bone are all equally thick; whole bones get slimmer when short.
  const r = part ? Math.min(h * 0.27, 28) : Math.min(h * 0.27, w * 0.2, 36);
  const t = r * 0.78;
  const left = part !== "middle" && part !== "right";
  const right = part !== "middle" && part !== "left";
  const x0 = left ? r + O : O;
  const x1 = right ? w - r - O : w - O;
  const zig = Math.min(11, w * 0.08);
  const leftEdge = left ? `L${x0} ${t} L${x0} ${-t}` : `L${x0} ${t} L${x0 + zig} ${t * 0.35} L${x0} ${-t * 0.3} L${x0 + zig} ${-t}`;
  const rightEdge = right ? `L${x1} ${-t} L${x1} ${t}` : `L${x1 - zig} ${-t} L${x1} ${-t * 0.35} L${x1 - zig} ${t * 0.3} L${x1} ${t}`;
  const knobs = [...(left ? [x0] : []), ...(right ? [x1] : [])];
  const shape = (
    <>
      <path d={`M${x0} ${-t} ${rightEdge} ${leftEdge}Z`} />
      {knobs.map((x) => <g key={x}><circle cx={x} cy={-r * 0.8} r={r} /><circle cx={x} cy={r * 0.8} r={r} /></g>)}
    </>
  );
  const inner = left ? x0 + r * 0.7 : x0 + zig + 4;
  const outer = right ? x1 - r * 0.7 : x1 - zig - 4;
  return (
    <Toy shape={shape} look={look}>
      <g strokeLinecap="round" fill="none">
        <path d={`M${inner} ${t * 0.62} H${Math.max(inner, outer)}`} stroke={look.shade} strokeWidth={t * 0.42} />
        <path d={`M${inner} ${-t * 0.5} H${inner + Math.max(0, outer - inner) * 0.72}`} stroke={look.shine} strokeWidth={t * 0.26} />
        {knobs.map((x) => (
          <g key={x}>
            <path d={`M${x - r * 0.5} ${-r * 1.2} a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 0.55} ${-r * 0.26}`} stroke={look.shine} strokeWidth={r * 0.22} />
            <path d={`M${x - r * 0.45} ${r * 1.42} a${r * 0.7} ${r * 0.7} 0 0 0 ${r * 0.9} 0`} stroke={look.shade} strokeWidth={r * 0.24} />
          </g>
        ))}
      </g>
    </Toy>
  );
};

const claw = (w: number, h: number) => {
  const y = (part: number) => (part - 0.5) * h;
  const x = (part: number) => O + part * (w - O * 2);
  const shape = <path d={`M${x(0)} ${y(0.42)} C${x(0)} ${y(0.05)} ${x(0.2)} ${y(-0.02)} ${x(0.4)} ${y(0.06)} C${x(0.72)} ${y(0.16)} ${x(0.95)} ${y(0.5)} ${x(1)} ${y(0.97)} C${x(0.8)} ${y(0.68)} ${x(0.56)} ${y(0.6)} ${x(0.36)} ${y(0.72)} C${x(0.18)} ${y(0.86)} ${x(0)} ${y(0.8)} ${x(0)} ${y(0.42)}Z`} />;
  return (
    <Toy shape={shape} look={{ fill: "#8a7f9e", shade: "#5d5273", shine: "#e6dff5" }}>
      <g fill="none" strokeLinecap="round">
        <path d={`M${x(0.27)} ${y(0.13)} C${x(0.34)} ${y(0.35)} ${x(0.32)} ${y(0.55)} ${x(0.25)} ${y(0.7)}`} stroke={INK} strokeWidth="5" />
        <path d={`M${x(0.42)} ${y(0.2)} C${x(0.66)} ${y(0.26)} ${x(0.82)} ${y(0.44)} ${x(0.9)} ${y(0.62)}`} stroke="#e6dff5" strokeWidth="9" />
        <path d={`M${x(0.09)} ${y(0.36)} Q${x(0.1)} ${y(0.2)} ${x(0.2)} ${y(0.18)}`} stroke="#e6dff5" strokeWidth="8" />
      </g>
    </Toy>
  );
};

const tooth = (w: number, h: number) => {
  const y = (part: number) => (part - 0.5) * h;
  const x = (part: number) => O + part * (w - O * 2);
  const crown = `M${x(0.34)} ${y(0.06)} C${x(0.62)} ${y(0.04)} ${x(0.86)} ${y(0.28)} ${x(1)} ${y(0.72)} C${x(0.8)} ${y(0.86)} ${x(0.56)} ${y(0.96)} ${x(0.34)} ${y(0.94)}Z`;
  const shape = (
    <path d={`M${x(0)} ${y(0.5)} C${x(0)} ${y(0.2)} ${x(0.14)} ${y(0.12)} ${x(0.34)} ${y(0.06)} C${x(0.62)} ${y(0.04)} ${x(0.86)} ${y(0.28)} ${x(1)} ${y(0.72)} C${x(0.8)} ${y(0.86)} ${x(0.56)} ${y(0.96)} ${x(0.34)} ${y(0.94)} C${x(0.14)} ${y(0.88)} ${x(0)} ${y(0.8)} ${x(0)} ${y(0.5)}Z`} />
  );
  return (
    <Toy shape={shape} look={{ fill: "#c98d55", shade: "#9a6236", shine: "#efc394" }}>
      <path d={crown} fill="#fff6e2" />
      <g fill="none" strokeLinecap="round">
        <path d={`M${x(0.34)} ${y(0.07)} C${x(0.42)} ${y(0.35)} ${x(0.42)} ${y(0.65)} ${x(0.34)} ${y(0.93)}`} stroke={INK} strokeWidth="5" />
        <path d={`M${x(0.46)} ${y(0.82)} C${x(0.62)} ${y(0.82)} ${x(0.78)} ${y(0.76)} ${x(0.88)} ${y(0.7)}`} stroke="#e6cfa4" strokeWidth="9" />
        <path d={`M${x(0.5)} ${y(0.2)} C${x(0.64)} ${y(0.22)} ${x(0.76)} ${y(0.32)} ${x(0.84)} ${y(0.44)}`} stroke="#ffffff" strokeWidth="8" />
        <path d={`M${x(0.08)} ${y(0.42)} Q${x(0.11)} ${y(0.24)} ${x(0.24)} ${y(0.21)}`} stroke="#efc394" strokeWidth="7" />
      </g>
    </Toy>
  );
};

const feather = (w: number, h: number) => {
  const barbs = Math.max(3, Math.round(w / 62));
  const from = w * 0.2;
  const shape = (
    <path d={`M${O} -3 L${from} -4 C${w * 0.26} ${-h * 0.5} ${w * 0.7} ${-h * 0.56} ${w - O} 0 C${w * 0.7} ${h * 0.56} ${w * 0.26} ${h * 0.5} ${from} 4 L${O} 3Z`} />
  );
  return (
    <Toy shape={shape} look={{ fill: "#ff9f43", shade: "#d9701c", shine: "#ffd9a1" }}>
      <g fill="none" strokeLinecap="round">
        {Array.from({ length: barbs }, (_, i) => {
          const x = from + ((i + 0.6) / (barbs + 0.6)) * (w * 0.68);
          const reach = h * 0.34 * Math.sin((Math.PI * (i + 1)) / (barbs + 1));
          return <path key={i} d={`M${x} 0 L${x + 20} ${-reach} M${x} 0 L${x + 20} ${reach}`} stroke="#d9701c" strokeWidth="6" />;
        })}
        <path d={`M${O + 4} 0 H${w - O * 6}`} stroke="#fff1d2" strokeWidth="6" />
      </g>
    </Toy>
  );
};

/** A three-toed print pressed into the ground: no outline, a dark hollow with a lit rim. */
const foot = (w: number, h: number) => {
  const shape = (
    <g transform={`scale(${w / 100} ${h / 100}) translate(0 -50)`}>
      <path d="M0 50 C0 33 12 27 27 31 C36 19 50 2 74 0 C86 0 90 9 83 17 C75 26 66 32 60 37 C74 35 92 41 100 50 C92 59 74 65 60 63 C66 68 75 74 83 83 C90 91 86 100 74 100 C50 98 36 81 27 69 C12 73 0 67 0 50Z" />
    </g>
  );
  return (
    <>
      <g transform="translate(0 6)" fill="#e6a878">{shape}</g>
      <g fill="#4a2415">{shape}</g>
      <g fill="#6d3a22" transform={`translate(${w * 0.06} 6) scale(0.88)`}>{shape}</g>
    </>
  );
};

export function Find({ item, w, h }: { item: MeasureItem; w: number; h: number }) {
  switch (item.kind) {
    case "bone": return bone(w, h, item.tone ? TONES[item.tone] : BONE, item.part);
    case "claw": return claw(w, h);
    case "tooth": return tooth(w, h);
    case "feather": return feather(w, h);
    case "foot": return foot(w, h);
    default: return <DinoShadow species={item.species ?? "trex"} w={w} h={h} />;
  }
}
