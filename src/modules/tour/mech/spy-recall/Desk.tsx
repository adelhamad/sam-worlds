// The detective's desk at night: wood, a lamp, a grid of paper notes with a
// thing on each (or nothing), and the camera shutter that closes over it.
import type { CSSProperties, ReactNode, Ref } from "react";
import { RECALL_COLS, type RecallDesk, type RecallThing } from "../../../../engine/mech/spy-recall";
import { Icon } from "../../../../ui/icons/Icon";
import "./spy-recall.css";

export function Thing({ name }: { name: RecallThing }) {
  return <Icon name={name} size="var(--sr-art)" className="spy-recall-thing" />;
}

/** Eight steel blades; each slides sideways, together they open like an iris. */
function Shutter({ shut }: { shut: boolean }) {
  return (
    <div className={`spy-recall-shutter ${shut ? "is-shut" : ""}`} aria-hidden="true">
      <svg viewBox="-100 -100 200 200" preserveAspectRatio="xMidYMid slice">
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 45})`}><path className={i % 2 ? "is-odd" : ""} d="M0 0 L-166 -400 L166 -400 Z" /></g>
        ))}
      </svg>
    </div>
  );
}

function Lamp() {
  return (
    <svg className="spy-recall-lamp" viewBox="0 0 80 34" aria-hidden="true">
      <ellipse cx="40" cy="28" rx="13" ry="5" fill="#fff3bf" />
      <path d="M35 2h10v8H35z" fill="#c9962b" stroke="#16123a" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M28 9h24l17 17c1 2 0 3-2 3H13c-2 0-3-1-2-3z" fill="#2f9e75" stroke="#16123a" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M30 13 18 24" stroke="#fff" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export interface DeskProps {
  desk: RecallDesk;
  shut?: boolean;
  /** Small, without lamp (teach card). */
  mini?: boolean;
  cols?: number;
  gridRef?: Ref<HTMLDivElement>;
  label?: string;
  /** Draws one place; `style` carries the note's little tilt. */
  children: (thing: RecallThing | null, place: number, style: CSSProperties) => ReactNode;
}

const TILTS = [-2, 1.4, -0.8, 2.2, 1.6, -1.8, 2, -1.2, -1.4, 1, -2.2, 1.8];

export function Desk({ desk, shut = false, mini = false, cols = RECALL_COLS, gridRef, label, children }: DeskProps) {
  const vars = { "--sr-cols": cols, "--sr-rows": Math.ceil(desk.length / cols) } as CSSProperties;
  return (
    <div className={`spy-recall-desk ${mini ? "is-mini" : ""}`} style={vars} role="group" aria-label={label}>
      <div className="spy-recall-wood" aria-hidden="true" />
      <div className="spy-recall-grid" ref={gridRef}>
        {desk.map((thing, place) => children(thing, place, { "--tilt": `${TILTS[place % TILTS.length]}deg` } as CSSProperties))}
      </div>
      {!mini && <Shutter shut={shut} />}
      {!mini && <Lamp />}
    </div>
  );
}
