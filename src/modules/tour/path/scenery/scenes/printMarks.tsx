// Print Lab's nine landmarks (one per unit, in unit order) and its little printer.
import { reel, stack, type Filament, type PrintPiece } from "../../../../../ui/tour/printStack";
import { gear, INK, outline, thin } from "../draw";
import { Mover } from "../Mover";
import { ground } from "../pieces";
import type { Landmark } from "../types";

const bench = ground("#c98a52", "#8a5434");

/** Frame and bed of an open printer standing on (x, floor); 112 wide, 108 tall. */
export function printerFrame(x: number, floor: number) {
  return (
    <g transform={`translate(${x} ${floor})`} {...outline}>
      <path d="M-48-100h11v80h-11zM37-100h11v80H37z" fill="#c9d5e6" />
      <rect x="-54" y="-110" width="108" height="13" rx="6" fill="#5b6787" />
      <rect x="-30" y="-28" width="60" height="9" rx="3" fill="#5b6787" />
      <rect x="-58" y="-19" width="116" height="19" rx="8" fill="#ff9f43" />
      <circle cx="-44" cy="-9.5" r="4" fill="#7ff0ff" {...thin} />
      <path d="M-28-9.5h18" />
    </g>
  );
}

/** One print, start to finish (the head and the piece share it), joined half-way. */
const PRINT_TIME = { secs: 14, skip: 7 };

/** The moving half of that printer: the piece growing on the bed and the head above it. */
export function printing(x: number, floor: number, piece: PrintPiece, color: Filament) {
  const bedTop = floor - 28;
  return (
    <>
      <Mover x={x - 24} y={bedTop - 62} w={48} h={62} move="print" {...PRINT_TIME}>
        {stack({ piece, x: 24, y: 60, color, h: 3.8, line: 2.5 })}
      </Mover>
      <Mover x={x - 40} y={bedTop - 82} w={80} h={24} move="ride" {...PRINT_TIME}>
        <path d="M2 11h76" {...outline} strokeWidth="6" />
        <g className="tsc-shuttle">
          <rect x="28" y="1" width="24" height="16" rx="5" fill="#6ea8ff" {...thin} />
          <circle cx="40" cy="21" r="6" fill="#ffd166" opacity="0.5" />
          <path d="M34 17h12l-6 6z" fill="#ffd166" {...thin} strokeWidth="2.4" />
          <circle cx="35.5" cy="8" r="2" fill={INK} /><circle cx="44.5" cy="8" r="2" fill={INK} />
        </g>
      </Mover>
    </>
  );
}

export const turningReel = (x: number, y: number, r: number, color: Filament) => (
  <Mover x={x - r} y={y - r} w={r * 2} h={r * 2} move="reel" secs={20}>{reel(r, r, r - 2, color)}</Mover>
);

const SLICES = [0, 1, 2, 3];

export const printLandmarks: Landmark[] = [
  // 1 Meet the Printer: the machine at work
  { art: <>{bench}{printerFrame(100, 146)}</>, movers: printing(100, 146, "P", "teal") },
  {
    // 2 Layer by Layer: a rook beside its own slices
    art: (
      <>
        {bench}
        {stack({ piece: "R", x: 68, y: 146, color: "blue", h: 7, wide: 1.6 })}
        {SLICES.map((i) => <rect key={i} x={116 + i * 3} y={130 - i * 22} width={58 - i * 6} height="13" rx="6" fill={["#4677d8", "#6ea8ff", "#8fc4ff", "#c5e2ff"][i]} {...thin} />)}
      </>
    ),
    movers: <Mover x={120} y={30} w={50} h={20} move="bob" secs={5}><rect x="6" y="4" width="34" height="11" rx="5" fill="#eaf5ff" {...thin} /></Mover>,
  },
  {
    // 3 Will It Stand?: an arch that needed helper posts
    art: (
      <>
        {bench}
        <path d="M36 146V60h30v86zM134 146V60h30v86z" fill="#5fd68b" {...outline} />
        <path d="M36 60q64-52 128 0v14h-30q-34-26-68 0H36z" fill="#5fd68b" {...outline} />
        <path d="M84 146v-72M100 146V68M116 146v-72" fill="none" stroke="#ffd166" strokeWidth="5" strokeDasharray="7 4" />
        <path d="M38 88h26M38 114h26M136 88h26M136 114h26" fill="none" stroke="#2f9e62" strokeWidth="3" />
      </>
    ),
    movers: <Mover x={82} y={2} w={36} h={40} move="sway" secs={6} pivot="50% 100%">{stack({ piece: "B", x: 18, y: 38, color: "cream", h: 2.1, line: 2 })}</Mover>,
  },
  {
    // 4 Print Doctor: a tangled print and the doctor's tools
    art: (
      <>
        {bench}
        {stack({ piece: "N", x: 66, y: 146, color: "coral", h: 5, wide: 1.3, upTo: 8 })}
        <path d="M50 106c-24-30 40-44 28-14-8 22-44-22 0-28s22 46-2 30 6-42 24-24-18 30-4 40" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />
        <path d="M50 106c-24-30 40-44 28-14-8 22-44-22 0-28s22 46-2 30 6-42 24-24-18 30-4 40" fill="none" stroke="#ff7a70" strokeWidth="3.6" strokeLinecap="round" />
        <rect x="118" y="86" width="54" height="60" rx="10" fill="#f4f6ff" {...outline} />
        <path d="M137 98h16v10h10v16h-10v10h-16v-10h-10v-16h10z" fill="#ff6f91" {...thin} />
        <path d="M130 86v-8h30v8" fill="none" {...outline} />
      </>
    ),
    movers: <Mover x={130} y={26} w={36} h={36} move="bob" secs={4}><circle cx="15" cy="15" r="11" fill="#bfe6ff" fillOpacity="0.6" {...outline} /><path d="M23 23l9 9" {...outline} strokeWidth="6" /></Mover>,
  },
  {
    // 5 Block Builder: a queen made of blocks
    art: (
      <>
        {bench}
        {[[52, 122], [76, 122], [100, 122], [124, 122], [76, 98], [100, 98], [76, 74], [100, 74], [52, 50], [76, 50], [100, 50], [124, 50], [52, 26], [88, 26], [124, 26]].map(([x, y], i) => (
          <g key={`${x}-${y}`}>
            <rect x={x} y={y} width="24" height="24" rx="3" fill={["#ffd166", "#ffc24d", "#ffdf8a"][i % 3]} {...thin} />
            <path d={`M${x + 5} ${y + 6}h9`} stroke="#fff6d8" strokeWidth="3" strokeLinecap="round" />
          </g>
        ))}
      </>
    ),
  },
  {
    // 6 Spin a Piece: a half outline, and the king it spins into
    art: (
      <>
        {bench}
        <rect x="18" y="42" width="66" height="90" rx="8" fill="#eef3ff" {...outline} />
        <path d="M34 52v70" stroke="#7b5ce0" strokeWidth="3" strokeDasharray="6 5" />
        <path d="M34 58h12v10h-6l10 22-6 6h8l12 26H34" fill="#d9ceff" {...thin} />
        <path d="M30 132l-6 14M74 132l6 14" {...outline} />
        <ellipse cx="138" cy="144" rx="42" ry="9" fill="#5b6787" {...outline} />
        {stack({ piece: "K", x: 138, y: 140, color: "violet", h: 5.6 })}
      </>
    ),
    movers: <Mover x={108} y={20} w={60} h={24} move="bob" secs={4.5}><path d="M8 6C14 22 46 22 52 8" fill="none" stroke="#ffd166" strokeWidth="5" strokeLinecap="round" /><path d="M44 8l10-4 2 11z" fill="#ffd166" {...thin} /></Mover>,
  },
  {
    // 7 Code a Shape: words on a screen make a block
    art: (
      <>
        {bench}
        <path d="M30 118V42h104v76z" fill="#c4d0ff" {...outline} /><path d="M40 52h84v56H40z" fill="#17224f" {...outline} />
        <path d="M14 118h136l-10 16H24z" fill="#9fb0ea" {...outline} />
        <g fill="none" strokeWidth="7" strokeLinecap="round"><path d="M50 66h24" stroke="#ffc981" /><path d="M82 66h18" stroke="#7edbb2" /><path d="M58 80h40" stroke="#b49cf2" /><path d="M50 94h18" stroke="#7edbb2" /></g>
        <g {...outline}><path d="M148 118h26v28h-26z" fill="#35c9b4" /><path d="M148 118l8-10h26l-8 10z" fill="#7fe6d6" /><path d="M174 118l8-10v28l-8 10z" fill="#1f9484" /></g>
      </>
    ),
    movers: <Mover x={76} y={88} w={10} h={13} move="blink" secs={2.4}><path d="M0 0h10v13H0z" fill="#fff" /></Mover>,
  },
  {
    // 8 Ask the AI: a helper robot picturing a crown
    art: (
      <>
        {bench}
        <path d="M40 146v-34h56v34z" fill="#9fb0ea" {...outline} />
        <rect x="28" y="56" width="80" height="58" rx="18" fill="#dfe9f7" {...outline} />
        <rect x="38" y="68" width="60" height="30" rx="12" fill="#22305e" {...thin} />
        <circle cx="55" cy="82" r="6" fill="#7ff0ff" /><circle cx="81" cy="82" r="6" fill="#7ff0ff" />
        <path d="M68 56V42" {...outline} /><circle cx="68" cy="38" r="7" fill="#ff7a59" {...outline} />
        <path d="M112 18h66a8 8 0 0 1 8 8v36a8 8 0 0 1-8 8h-48l-16 14 4-14h-6a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8z" fill="#fff" {...outline} />
      </>
    ),
    movers: <Mover x={122} y={24} w={46} h={40} move="bob" secs={5}><path d="M5 34L2 10l12 10 9-16 9 16 12-10-3 24z" fill="#ffd166" {...thin} /></Mover>,
  },
  {
    // 9 Make It Real: the whole set on its board
    art: (
      <>
        {bench}
        <path d="M14 134h172l-8 14H22z" fill="#8a5434" {...outline} />
        <path d="M26 118h148l12 16H14z" fill="#f6dfb2" {...outline} />
        <path d="M44 118h22l-2 16H40zM92 118h24v16H92zM140 118h16l6 16h-22z" fill="#7a4a24" />
        {stack({ piece: "R", x: 36, y: 126, color: "orange", h: 3.6, wide: 0.8, line: 2.2 })}
        {stack({ piece: "Q", x: 68, y: 126, color: "violet", h: 4.6, wide: 0.8, line: 2.2 })}
        {stack({ piece: "K", x: 100, y: 126, color: "teal", h: 5, wide: 0.85, line: 2.2 })}
        {stack({ piece: "N", x: 134, y: 126, color: "coral", h: 4.4, wide: 0.8, line: 2.2 })}
        {stack({ piece: "P", x: 165, y: 126, color: "cream", h: 3.4, wide: 0.75, line: 2.2 })}
      </>
    ),
    movers: (
      <>
        <Mover x={40} y={6} w={22} h={22} move="blink" secs={5}><path d="M11 0l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#ffd166" /></Mover>
        <Mover x={142} y={24} w={18} h={18} move="blink" secs={6} skip={2}><path d="M9 0l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" fill="#fff4dc" /></Mover>
      </>
    ),
  },
];

/** Small drawings for the unit banners (48 × 48). */
export const printOrnaments = [
  <g key="spool">{reel(24, 24, 19, "orange")}</g>,
  <g key="pawn">{stack({ piece: "P", x: 24, y: 45, color: "teal", h: 2.8, line: 2 })}</g>,
  <g key="gear"><path d={gear(24, 21, 8)} fill="#ffc981" {...thin} /><circle cx="24" cy="24" r="7" fill="#17224f" {...thin} /></g>,
];
