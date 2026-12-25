// Clothes on Pogo's body, and what hangs on his back (drawn behind him). Body
// clothes are clipped to the body, so they squash and stretch with it, and
// leave the mouth free (its lowest point is y=169, x 96–144).
import { Pivot } from "../PogoFace";
import type { PogoPaint } from "../PogoProps";

/** The raised collar of a secret agent's coat: two stiff wings standing up past
    his cheeks, over a buttoned coat. */
export function CoatAndCollar({ paint }: { paint: PogoPaint }) {
  return (
    <g className="pgo-coat">
      <g clipPath={paint.bodyClip}>
        <path d="M40 152 Q80 178 120 190 Q160 178 200 152 V216 H40 Z" fill="#c4935a" />
        <path d="M120 190 V214" stroke="#7c5223" strokeWidth={2.6} />
        <circle cx={110} cy={203} r={3} fill="#5f3c17" /><circle cx={130} cy={203} r={3} fill="#5f3c17" />
      </g>
      {[1, -1].map((side) => (
        <g key={side} transform={side === 1 ? undefined : "translate(240 0) scale(-1 1)"} strokeLinejoin="round">
          <path d="M37 125 Q50 126 63 134 Q67 152 86 165 Q103 175 118 188 L101 200 L93 189 Q62 182 46 168 Q37 148 37 125 Z" fill="#efcf9a" stroke="#7c5223" strokeWidth={2.6} />
          <path d="M43 131 Q52 132 58 137 M72 164 Q86 174 100 183" fill="none" stroke="#fff3da" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
        </g>
      ))}
    </g>
  );
}

/** Yalla Arabic: a vest with a cross-stitched border, open at the front. */
export function EmbroideredVest({ paint }: { paint: PogoPaint }) {
  const diamonds: [number, number][] = [[86, 168], [90, 185], [92, 202]];
  return (
    <g className="pgo-vest" clipPath={paint.bodyClip}>
      {[1, -1].map((side) => (
        <g key={side} transform={side === 1 ? undefined : "translate(240 0) scale(-1 1)"}>
          <path d="M38 146 Q62 150 78 152 Q98 178 102 216 H38 Z" fill="#9b2242" />
          <path d="M78 152 Q98 178 102 216" fill="none" stroke="#5e0f27" strokeWidth={17} />
          <path d="M78 152 Q98 178 102 216" fill="none" stroke="#ffc94d" strokeWidth={2.6} />
          <path d="M66 151 Q82 180 85 216" fill="none" stroke="#ffc94d" strokeWidth={2.6} />
          {diamonds.map(([x, y], i) => (
            <g key={y} transform={`translate(${x - 5} ${y + 2}) rotate(${-24 + i * 9})`}>
              <path d="M0 -6.4 L5 0 L0 6.4 L-5 0 Z" fill={i % 2 ? "#4fd19a" : "#fff0d2"} />
              <path d="M0 -2.4 L2 0 L0 2.4 L-2 0 Z" fill="#9b2242" />
            </g>
          ))}
          <g stroke="#ffc94d" strokeWidth={2.2} strokeLinecap="round">
            <path d="M57 176 l6 6 m0 -6 l-6 6 M61 193 l6 6 m0 -6 l-6 6" />
          </g>
        </g>
      ))}
    </g>
  );
}

const NAVY = "#2c3f8f";

/** Bonjour French: a sailor-striped shirt and a small knotted scarf. */
export function BretonShirt({ paint }: { paint: PogoPaint }) {
  return (
    <g className="pgo-shirt">
      <g clipPath={paint.bodyClip}>
        <path d="M40 158 Q120 188 200 158 V216 H40 Z" fill="#fbfaff" />
        <path d="M40 181 Q120 207 200 181 M40 194 Q120 220 200 194" fill="none" stroke={NAVY} strokeWidth={6} />
        <path d="M40 207 Q120 233 200 207" fill="none" stroke={NAVY} strokeWidth={6} />
        <path d="M44 162 Q120 190 196 162" fill="none" stroke="#e5405a" strokeWidth={14} />
        <path d="M44 158 Q120 186 196 158" fill="none" stroke="#ff93a2" strokeWidth={2.8} opacity={0.8} />
      </g>
      <Pivot x={92} y={178} className="pg-scarf-tail">
        <path d="M92 177 Q90 192 78 203 L92 204 Q100 192 98 179 Z" fill="#c42a45" />
        <path d="M94 177 Q104 189 104 206 L115 197 Q114 184 100 176 Z" fill="#e5405a" />
      </Pivot>
      <ellipse cx={94} cy={178} rx={8.5} ry={7.5} fill="#f2566f" stroke="#a81f38" strokeWidth={1.6} />
    </g>
  );
}

export function BretonSleeve({ x }: { x: number }) {
  return (
    <g>
      <path d={`M${x - 9} 151 Q${x - 9} 141 ${x} 141 Q${x + 9} 141 ${x + 9} 151 L${x + 10.6} 166 Q${x} 170 ${x - 10.6} 166 Z`} fill="#fbfaff" stroke="#b7b2dd" strokeWidth={1.4} />
      <path d={`M${x - 8.6} 149 Q${x} 153 ${x + 8.6} 149 M${x - 9.6} 159 Q${x} 163 ${x + 9.6} 159`} fill="none" stroke={NAVY} strokeWidth={4} />
    </g>
  );
}

export function CoatSleeve({ x }: { x: number }) {
  return (
    <g>
      <path d={`M${x - 9.5} 151 Q${x - 9.5} 141 ${x} 141 Q${x + 9.5} 141 ${x + 9.5} 151 L${x + 11.5} 170 Q${x} 174 ${x - 11.5} 170 Z`} fill="#d9ae72" stroke="#94672f" strokeWidth={1.8} />
      <path d={`M${x - 11} 165 Q${x} 169 ${x + 11} 165`} fill="none" stroke="#7c5223" strokeWidth={3} />
    </g>
  );
}

/** World Tour: backpack straps and a camera on its own strap. */
export function StrapsAndCamera({ paint }: { paint: PogoPaint }) {
  return (
    <g className="pgo-straps">
      <g clipPath={paint.bodyClip} fill="none">
        <path d="M58 146 Q80 170 72 216 M182 146 Q160 170 168 216" stroke="#8d3a14" strokeWidth={15} />
        <path d="M58 146 Q80 170 72 216 M182 146 Q160 170 168 216" stroke="#ff8b3d" strokeWidth={11.5} />
        <path d="M52 150 Q84 172 104 188 M188 150 Q156 172 136 188" stroke="#2b2358" strokeWidth={5} />
      </g>
      <Pivot x={120} y={180} className="pgo-camera">
        <rect x={108} y={175.5} width={16} height={8} rx={3} fill="#3a3270" />
        <rect x={95} y={180} width={50} height={31} rx={7} fill="#f3f0ff" stroke="#2b2358" strokeWidth={2.6} />
        <path d="M96.5 189 H143.5 V201 H96.5 Z" fill="#4b4190" />
        <circle cx={120} cy={195.5} r={11.5} fill="#2b2358" stroke="#f3f0ff" strokeWidth={2.4} />
        <circle cx={120} cy={195.5} r={6.5} fill="#7fb4ff" />
        <circle cx={117.4} cy={192.8} r={2.4} fill="#fff" />
        <circle cx={138} cy={185} r={2.4} fill="#ff5d6c" />
      </Pivot>
    </g>
  );
}

export function Backpack() {
  return (
    <g className="pgo-pack" strokeLinejoin="round">
      <g transform="rotate(17 196 104)">
        <rect x={188} y={74} width={17} height={62} rx={5} fill="#fff1cf" stroke="#a87830" strokeWidth={2.2} />
        <path d="M188 88 H205" stroke="#ff6b5e" strokeWidth={5} />
        <ellipse cx={196.5} cy={76} rx={8.4} ry={3.6} fill="#f1d79a" stroke="#a87830" strokeWidth={1.8} />
      </g>
      <rect x={31} y={110} width={178} height={102} rx={32} fill="#2fa37c" stroke="#14553f" strokeWidth={2.6} />
      <rect x={22} y={160} width={30} height={44} rx={11} fill="#3fbe92" stroke="#14553f" strokeWidth={2.4} />
      <rect x={188} y={160} width={30} height={44} rx={11} fill="#3fbe92" stroke="#14553f" strokeWidth={2.4} />
      <path d="M40 130 Q44 118 58 115" fill="none" stroke="#8ff0c9" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
    </g>
  );
}

/** The cape behind him: Chess Camp's own, and the red one of the hero mood. */
export function Cape({ color, dark, trim }: { color: string; dark: string; trim: string }) {
  return (
    <Pivot x={120} y={142} className="pgo-cape">
      <path d="M62 138 C38 158 22 186 12 211 Q30 222 46 212 Q66 224 84 214 Q102 224 120 215 Q138 224 156 214 Q174 224 194 212 Q210 222 228 211 C218 186 202 158 178 138 Z" fill={color} stroke={dark} strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M12 211 Q30 222 46 212 Q66 224 84 214 Q102 224 120 215 Q138 224 156 214 Q174 224 194 212 Q210 222 228 211" fill="none" stroke={trim} strokeWidth={6} strokeLinecap="round" />
      <path d="M50 164 Q38 184 33 206 M190 164 Q202 184 207 206" fill="none" stroke={dark} strokeWidth={4} strokeLinecap="round" opacity={0.45} />
    </Pivot>
  );
}

export function RoyalCape() {
  return <Cape color="#d8345f" dark="#7f1236" trim="#fff4dc" />;
}

/** The cape's fluffy collar with its gold clasp. */
export function RoyalCollar({ paint }: { paint: PogoPaint }) {
  return (
    <g className="pgo-neck">
      <g clipPath={paint.bodyClip}>
        <path d="M44 157 Q120 187 196 157 L196 176 Q120 206 44 176 Z" fill="#fff8ea" />
        <path d="M44 175 Q120 205 196 175" fill="none" stroke="#d9c6a2" strokeWidth={2.6} />
        <g fill="#3b2a78">
          {[[64, 171], [84, 178], [156, 178], [176, 171]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={2.4} ry={4.2} />)}
        </g>
      </g>
      <circle cx={120} cy={183} r={9.5} fill="#ffcb3f" stroke="#a8640c" strokeWidth={2.4} />
      <path d="M120 177.5 L125 183 L120 188.5 L115 183 Z" fill="#ff6b8b" />
    </g>
  );
}

/** The fossil hunter's brush, held in the left mitten and pointing along the arm. */
export function LittleBrush({ x }: { x: number }) {
  return (
    <g className="pgo-brush" strokeLinejoin="round">
      <rect x={x - 4} y={164} width={8} height={36} rx={4} fill="#e8a24a" stroke="#7a4f1f" strokeWidth={2} />
      <rect x={x - 8} y={196} width={16} height={8} rx={2.4} fill="#c9d2ea" stroke="#5d678c" strokeWidth={1.8} />
      <path d={`M${x - 8} 204 H${x + 8} L${x + 10} 219 Q${x + 5} 216 ${x + 3} 221 Q${x} 217 ${x - 3} 221 Q${x - 6} 216 ${x - 10} 219 Z`} fill="#fff1cf" stroke="#a87830" strokeWidth={1.8} />
    </g>
  );
}
