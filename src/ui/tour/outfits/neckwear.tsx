// What Pogo wears round his neck. A band hugs the body between y=159 and y=203,
// just under the widest grin, and is clipped to the body; loose tails use the
// `pg-scarf-tail` class so every mood already moves them.
import { Pivot } from "../PogoFace";
import type { PogoPaint } from "../PogoProps";

const BAND = "M44 159 Q120 187 196 159 L196 173 Q120 203 44 173 Z";
const BAND_MID = "M44 166 Q120 195 196 166";

/** Fossil Hunters: a dotted red neckerchief, knotted at the side like a trail scarf. */
export function Neckerchief({ paint }: { paint: PogoPaint }) {
  const dots: [number, number][] = [[62, 171], [78, 177], [95, 181], [113, 183], [148, 179], [180, 171]];
  return (
    <g className="pgo-neck">
      <g clipPath={paint.bodyClip}>
        <path d={BAND} fill="#e5484d" />
        <path d="M44 161 Q120 189 196 161" fill="none" stroke="#ff8d85" strokeWidth={3} opacity={0.8} />
        <path d="M44 172 Q120 202 196 172" fill="none" stroke="#a3232f" strokeWidth={2.4} opacity={0.55} />
        <g fill="#fff3ea">{dots.map(([x, y]) => <circle key={x} cx={x} cy={y} r={2.7} />)}</g>
      </g>
      <Pivot x={133} y={183} className="pg-scarf-tail">
        <g stroke="#a3232f" strokeWidth={1.8} strokeLinejoin="round">
          <path d="M129 184 Q124 198 112 208 L134 212 Q138 198 137 185 Z" fill="#c9343f" />
          <path d="M131 184 Q142 196 146 214 L161 201 Q152 188 139 181 Z" fill="#e5484d" />
        </g>
        <g fill="#fff3ea"><circle cx={126} cy={204} r={2.3} /><circle cx={144} cy={195} r={2.3} /><circle cx={149} cy={204} r={2.3} /></g>
      </Pivot>
      <rect x={124} y={174} width={18} height={16} rx={7} fill="#f0605f" stroke="#a3232f" strokeWidth={1.8} />
      <path d="M129 178.5 Q133 176.5 137 178" fill="none" stroke="#ffb9b0" strokeWidth={2.6} strokeLinecap="round" />
    </g>
  );
}

/** Checkers Club: a chunky scarf striped in the colours of the two sides. */
export function StripedScarf({ paint }: { paint: PogoPaint }) {
  const tail = "M158 182 L154 221 L170 223 L175 182 Z";
  return (
    <g className="pgo-neck">
      <g clipPath={paint.bodyClip} fill="none">
        <path d={BAND_MID} stroke="#fff1e6" strokeWidth={21} />
        <path d={BAND_MID} stroke="#f0564f" strokeWidth={21} strokeDasharray="15 15" />
        <path d="M44 158 Q120 187 196 158" stroke="#fff" strokeWidth={2.6} opacity={0.45} />
        <path d="M44 175.5 Q120 204 196 175.5" stroke="#7a2140" strokeWidth={2} opacity={0.35} />
      </g>
      <Pivot x={166} y={181} className="pg-scarf-tail">
        <path d="M156 222 v6 M161 223 v6 M166 223 v6" stroke="#fff1e6" strokeWidth={3} strokeLinecap="round" />
        <path d={tail} fill="#fff1e6" stroke="#a8323b" strokeWidth={1.8} strokeLinejoin="round" />
        <path d="M157 190 L174 191 L173.5 200 L156.5 199 Z M155.6 208 L172 209 L171 218 L154.6 217 Z" fill="#f0564f" />
      </Pivot>
      <rect x={155} y={171} width={23} height={18} rx={8} fill="#f0564f" stroke="#a8323b" strokeWidth={1.8} transform="rotate(-9 166 180)" />
      <path d="M161 176 Q166 173 171 174" fill="none" stroke="#ffb0a6" strokeWidth={3} strokeLinecap="round" />
    </g>
  );
}

/** Tick Tock: a bow tie on a white collar, and a pocket watch on its chain. */
export function BowTieAndWatch({ paint }: { paint: PogoPaint }) {
  return (
    <g className="pgo-neck">
      <g clipPath={paint.bodyClip}>
        <path d={BAND} fill="#f7f4ff" />
        <path d="M44 172 Q120 202 196 172" fill="none" stroke="#b9afe6" strokeWidth={2.6} />
      </g>
      <g strokeLinejoin="round" stroke="#8c1d45" strokeWidth={2.2}>
        <path d="M118 181 L90 167 Q85 181 90 197 Z" fill="#f2487a" />
        <path d="M122 181 L150 167 Q155 181 150 197 Z" fill="#f2487a" />
        <rect x={112} y={173} width={16} height={16} rx={5.5} fill="#ff7da3" />
      </g>
      <path d="M95 175 L105 180 M145 175 L135 180" stroke="#ffc0d3" strokeWidth={3} strokeLinecap="round" />
      <path d="M124 187 Q136 206 158 191" fill="none" stroke="#ffd35a" strokeWidth={3} strokeDasharray="4.5 2.6" strokeLinecap="round" />
      <Pivot x={158} y={189} className="pgo-watch">
        <path d="M158 188 V197" stroke="#ffd35a" strokeWidth={3} />
        <rect x={154.5} y={194} width={7} height={5} rx={2} fill="#e09a1c" />
        <circle cx={158} cy={210} r={13} fill="#ffc43a" stroke="#96590c" strokeWidth={2.2} />
        <circle cx={158} cy={210} r={9} fill="#fffaf0" />
        <path d="M158 204.5 V210 L162.4 212.4" fill="none" stroke="#24104f" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
      </Pivot>
    </g>
  );
}
