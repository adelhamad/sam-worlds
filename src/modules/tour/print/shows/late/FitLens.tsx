// The magnifying glass of the film "fit": the side of the peg and the side of
// the hole, layer on layer, so near that the bulging lines can be seen.
import { FILMS2 } from "../../../../../strings/print/films2";
import { Tag } from "../kit/art";

const LAYER = 25;
const ROWS = 9;
/** How far a line of plastic bulges out over the line that was drawn. */
const BULGE = 9;

/** One wall made of round-edged layers; `way` 1 = bulges to the right. */
function Wall({ x, way, fill, line }: { x: number; way: 1 | -1; fill: string; line: string }) {
  return (
    <g>
      {Array.from({ length: ROWS }, (_, i) => {
        const y = -10 + i * LAYER;
        const edge = x + way * BULGE;
        return <path key={i} d={`M${x - way * 150} ${y}H${edge - way * 12}q${way * 12} 0 ${way * 12} ${LAYER / 2}t${-way * 12} ${LAYER / 2}H${x - way * 150}z`} fill={fill} stroke={line} strokeWidth="2.500" />;
      })}
    </g>
  );
}

/** `gap` = how much wider the hole is than the peg, mm (0, 0.2, 0.4). */
export function FitLens({ gap, card }: { gap: number; card: boolean }) {
  const open = gap * 90;
  const touch = open < 2 * BULGE + 2;
  return (
    <span className="pl-lt-lens">
      <svg viewBox="0 0 220 220" aria-hidden="true">
        <defs><clipPath id="pl-lt-lens"><circle cx="110" cy="110" r="98" /></clipPath></defs>
        <path d="M178 178l36 36" stroke="#8a5a2b" strokeWidth="22" strokeLinecap="round" />
        <circle cx="110" cy="110" r="104" fill="#0a0f29" />
        <g clipPath="url(#pl-lt-lens)">
          <Wall x={100} way={1} fill="#8b6cff" line="#5b3fd6" />
          <g className="pl-lt-lens-hole" style={{ transform: `translateX(${open}px)` }}><Wall x={100} way={-1} fill="#5fd68b" line="#33a05f" /></g>
          {touch && Array.from({ length: ROWS }, (_, i) => <ellipse key={i} className="pl-lt-rub" cx={100 + open / 2} cy={2.5 + i * LAYER} rx={BULGE + 3 - open / 2} ry="9" style={{ animationDelay: `${(i % 3) * 0.14}s` }} />)}
          {card && <g className="pl-lt-card-in"><rect x={100 + BULGE + 3} y="-20" width={Math.max(4, open - 2 * BULGE - 6)} height="190" rx="3" fill="#ffd166" stroke="#c9962b" strokeWidth="2" /></g>}
        </g>
        <circle cx="110" cy="110" r="101" fill="none" stroke="#d5ddf6" strokeWidth="10" /><path d="M42 74q14-30 44-40" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity="0.75" />
      </svg>
      <Tag key={gap} tone={touch ? "amber" : "yes"}>{[FILMS2.fit.bulge, FILMS2.fit.tight, FILMS2.fit.gap][Math.round(gap / 0.2)]}</Tag>
    </span>
  );
}
