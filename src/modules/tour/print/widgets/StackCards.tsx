// The slice cards of "stack": each layer seen from straight above, lying on a
// small plate whose tab shows where the front is (as on the 3D plate).
import type { CSSProperties } from "react";
import { INK, type Plastic } from "../art2d/ink";

interface SliceTopProps {
  w: number;
  d: number;
  /** "1"/"0", index = y*w + x; y = 0 is the front, drawn at the bottom. */
  cells: string;
  plastic: Plastic;
  className?: string;
}

const PAD = 14;
const U = 40;

export function SliceTop({ w, d, cells, plastic, className = "" }: SliceTopProps) {
  const [colour, deep, shine] = plastic;
  const [wide, tall] = [w * U + PAD * 2, d * U + PAD * 2];
  return (
    <svg className={`pl-top ${className}`} viewBox={`0 0 ${wide} ${tall + 10}`} aria-hidden="true">
      <rect x={wide / 2 - 24} y={tall - 12} width="48" height="20" rx="7" fill={INK.plateLight} />
      <rect width={wide} height={tall} rx="15" fill={INK.plateDeep} />
      <rect x="4" y="4" width={wide - 8} height={tall - 8} rx="12" fill={INK.plate} />
      {Array.from(cells).map((cell, i) => {
        const [x, y] = [PAD + (i % w) * U, PAD + (d - 1 - Math.floor(i / w)) * U];
        return cell === "1"
          ? (
            <g key={i}>
              <rect x={x} y={y} width={U} height={U} fill={colour} stroke={deep} strokeWidth="3" />
              <path d={`M${x + 8} ${y + 9}h${U - 16}`} stroke={shine} strokeWidth="4" strokeLinecap="round" opacity="0.8" />
            </g>
          )
          : <circle key={i} cx={x + U / 2} cy={y + U / 2} r="3.4" fill={INK.plateLight} />;
      })}
    </svg>
  );
}

interface CardsProps {
  w: number;
  d: number;
  cards: Array<{ id: string; cells: string }>;
  /** Ids on the pile, bottom first. */
  pile: string[];
  plastic: Plastic;
  disabled: boolean;
  label: (nth: number) => string;
  onTap: (id: string) => void;
  onGrab: (event: React.PointerEvent<HTMLElement>, id: string) => void;
}

/** Four fit in one row; more go in two. */
const columns = (many: number) => (many <= 4 || many > 6 ? 4 : 3);

export function StackCards({ w, d, cards, pile, plastic, disabled, label, onTap, onGrab }: CardsProps) {
  return (
    <div className="pl-stack-cards" style={{ "--cols": columns(cards.length) } as CSSProperties}>
      {cards.map(({ id, cells }, i) => {
        const at = pile.indexOf(id);
        return (
          <button
            key={id} type="button" className={`pl-stack-card ${at >= 0 ? "is-used" : ""}`} data-testid={`pl-card-${id}`}
            aria-label={label(i + 1)} aria-pressed={at >= 0} disabled={disabled} onClick={() => onTap(id)}
            onPointerDown={(event) => { if (at < 0) onGrab(event, id); }}
          >
            <SliceTop w={w} d={d} cells={cells} plastic={plastic} />
            {at >= 0 && <b className="pl-stack-nth">{at + 1}</b>}
          </button>
        );
      })}
    </div>
  );
}
