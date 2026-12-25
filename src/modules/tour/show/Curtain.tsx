// The curtain, the scalloped valance with its bulbs, and the title marquee.
import { SHOW } from "../../../strings/show";

const BULBS = Array.from({ length: 9 }, (_, i) => i);

/** One half of the velvet: folds are drawn, the hem is wavy. */
function Drape({ side }: { side: "left" | "right" }) {
  return (
    <svg className={`sh-drape is-${side}`} viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 0H100V194q-6 8-12 0t-13 0-12 0-13 0-12 0-13 0-12 0-13 0Z" fill="#8c2f6b" />
      {[6, 26, 46, 66, 86].map((x) => <path key={x} d={`M${x} 0h9q3 100-1 196h-9q4-96 1-196Z`} fill="#6d1f53" />)}
      {[17, 37, 57, 77, 96].map((x) => <path key={x} d={`M${x} 0h4q2 100 0 196h-3q2-96-1-196Z`} fill="#b34a8c" opacity="0.75" />)}
      <path d="M0 184H100" stroke="#ffd166" strokeWidth="3.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function Curtain({ title, open, onTap }: { title: string; open: boolean; onTap: () => void }) {
  return (
    <div className={`sh-curtain ${open ? "is-open" : ""}`} onClick={onTap} data-testid="show-curtain">
      <Drape side="left" />
      <Drape side="right" />
      <svg className="sh-valance" viewBox="0 0 400 30" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0H400V12a25 16 0 0 1-50 0 25 16 0 0 1-50 0 25 16 0 0 1-50 0 25 16 0 0 1-50 0 25 16 0 0 1-50 0 25 16 0 0 1-50 0 25 16 0 0 1-50 0 25 16 0 0 1-50 0Z" fill="#a33c7c" />
        <path d="M400 12a25 16 0 0 1-50 0 25 16 0 0 1-50 0 25 16 0 0 1-50 0 25 16 0 0 1-50 0 25 16 0 0 1-50 0 25 16 0 0 1-50 0 25 16 0 0 1-50 0 25 16 0 0 1-50 0" fill="none" stroke="#ffd166" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="sh-marquee">
        <span className="sh-bulbs" aria-hidden="true">{BULBS.map((i) => <i key={i} />)}</span>
        <span className="sh-presents">{SHOW.presents}</span>
        <h2 className="sh-title">{title}</h2>
        <span className="sh-bulbs" aria-hidden="true">{BULBS.map((i) => <i key={i} />)}</span>
      </div>
    </div>
  );
}
