// Code Lab: floating blocks above a board of glowing circuit lines.
import { gear, hills, INK, outline, skyline, thin } from "../draw";
import { Drifter, Mover } from "../Mover";
import { ground, stars } from "../pieces";
import type { Scene } from "../types";

/** A toy cube: front face w x w at (x, y) with a top and a side. */
const cube = (x: number, y: number, w: number, colors: [string, string, string], pen: object = thin) => (
  <g transform={`translate(${x} ${y})`} {...pen}>
    <path d={`M0 0h${w}v${w}H0z`} fill={colors[0]} />
    <path d={`M0 0l${w * 0.3} ${-w * 0.28}h${w}L${w} 0z`} fill={colors[1]} />
    <path d={`M${w} 0l${w * 0.3} ${-w * 0.28}v${w}L${w} ${w}z`} fill={colors[2]} />
  </g>
);
const GREEN: [string, string, string] = ["#4fb58c", "#7edbb2", "#37896a"];
const PLUM: [string, string, string] = ["#8a6fd8", "#b49cf2", "#6650ab"];
const AMBER: [string, string, string] = ["#e0a04e", "#ffc981", "#b2752f"];
const DIM: [string, string, string] = ["#2f3f7a", "#3d5092", "#273467"];

/** Lines of a circuit with a pad at each end. */
const circuit = (d: string, pads: [number, number][], color: string, width = 5) => (
  <g>
    <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" />
    {pads.map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r={width * 1.7} fill="#17224f" stroke={color} strokeWidth={width} />)}
  </g>
);

const far = (
  <>
    <path d={skyline(400, [[120, 280], [60, 220], [90, 310], [130, 190], [80, 260], [100, 330], [70, 230], [130, 290], [90, 170], [130, 280]])} fill="#1f2c62" />
    {circuit("M60 300V240H140V150H230M330 210V130H420V80M560 320V200H650M850 190V110H760V60M940 290V220", [[60, 300], [230, 150], [420, 80], [650, 200], [760, 60], [940, 220]], "#33498c", 5)}
    {cube(250, 60, 46, DIM, {})}{cube(520, 110, 60, DIM, {})}{cube(890, 40, 40, DIM, {})}
  </>
);

const mid = (
  <>
    <path d="M0 200h160l30-40h180l30 40h230l40-54h170l40 54h220v130H0z" fill="#25356f" />
    {circuit("M0 250h120l26-34h200l26 34h260l30-40h180l26 40h232M200 330v-50h90v-34M690 330v-44h120v-34M960 330v-46", [[290, 246], [810, 252], [960, 284]], "#4562ae", 6)}
    {cube(214, 98, 60, ["#3f558f", "#5672b4", "#334678"], {})}
    {cube(720, 92, 54, ["#5a4a96", "#7663b8", "#483a7b"], {})}
  </>
);

const near = (
  <>
    <path d={hills(1200, 210, [40, 40, 40])} fill="#2b4a7c" stroke={INK} strokeWidth="4" />
    <path d="M0 66h1200v144H0z" fill="#233d6b" />
    {circuit("M0 100h180l30 34h210l30-34h300l30 34h200l30-34h190M120 66v34M560 66v34M940 66v68", [[120, 66], [560, 66], [940, 66]], "#4fa08c", 6)}
    {circuit("M0 170h320l24-20h240l24 20h592", [], "#6a5fb4", 6)}
    <g {...thin}>
      <path d="M300 40V8h90v32z" fill="#17224f" /><path d="M312 40v14M330 40v14M348 40v14M366 40v14M384 40v14" fill="none" />
      <path d="M316 20h20M344 20h30M316 30h36" fill="none" stroke="#7edbb2" />
    </g>
    {cube(720, 4, 36, ["#7a63c4", "#a58ee6", "#5a479a"])}{cube(1040, 8, 32, ["#c98a45", "#edb873", "#9d6930"])}
  </>
);

const board = ground("#3f6aa3", "#2a4778");
const landmarks: Scene["landmarks"] = [
  { art: <>{board}{cube(44, 92, 52, GREEN, outline)}{cube(102, 92, 52, PLUM, outline)}{cube(74, 38, 52, AMBER, outline)}</> },
  {
    // a friendly robot
    art: (
      <>
        {board}
        <path d="M64 146v-14h20v14zM116 146v-14h20v14z" fill="#6d7fc0" {...outline} />
        <path d="M56 132V94h88v38z" fill="#9fb0ea" {...outline} />
        <path d="M48 90V40h104v50z" fill="#c4d0ff" {...outline} />
        <path d="M60 52h80v28H60z" fill="#17224f" {...outline} />
        <path d="M56 104c-20 0-24 10-22 24M144 104c18 0 24-12 22-28" fill="none" {...outline} />
        <path d="M100 40V22" {...outline} /><circle cx="100" cy="18" r="8" fill="#ffc981" {...outline} />
        <path d="M84 112h32" stroke="#4fb58c" strokeWidth="8" strokeLinecap="round" />
      </>
    ),
    movers: <Mover x={70} y={56} w={60} h={20} move="blink" secs={5}><circle cx="14" cy="10" r="7" fill="#7edbb2" /><circle cx="46" cy="10" r="7" fill="#7edbb2" /></Mover>,
  },
  {
    // the loop machine
    art: <>{board}<path d="M52 146l14-34h68l14 34z" fill="#6650ab" {...outline} /><path d="M100 112V74" {...outline} strokeWidth="10" /></>,
    movers: (
      <>
        <Mover x={56} y={14} w={88} h={88} move="spin" secs={24}><path d={gear(44, 42, 9)} fill="#ffc981" {...outline} /><circle cx="44" cy="44" r="14" fill="#17224f" {...outline} /></Mover>
        <Mover x={132} y={70} w={50} h={50} move="unspin" secs={14}><path d={gear(25, 24, 7)} fill="#7edbb2" {...outline} /><circle cx="25" cy="25" r="7" fill="#17224f" {...outline} /></Mover>
      </>
    ),
  },
  {
    // a screen with a program on it
    art: (
      <>
        {board}
        <path d="M84 146l4-22h24l4 22z" fill="#6d7fc0" {...outline} />
        <path d="M30 124V34h140v90z" fill="#c4d0ff" {...outline} /><path d="M42 112V46h116v66z" fill="#17224f" {...outline} />
        <g fill="none" strokeWidth="8" strokeLinecap="round"><path d="M56 60h30" stroke="#ffc981" /><path d="M70 74h42" stroke="#7edbb2" /><path d="M70 88h26" stroke="#b49cf2" /><path d="M56 101h20" stroke="#ffc981" /></g>
      </>
    ),
    movers: <Mover x={84} y={95} w={12} h={14} move="blink" secs={2.4}><path d="M0 0h12v14H0z" fill="#fff" /></Mover>,
  },
];

export const codeScene: Scene = {
  sky: "linear-gradient(#0c1438 0%, #14235a 46%, #243a7c 100%)",
  late: "linear-gradient(#120f3a 0%, #2a2064 48%, #4b3a8c 100%)",
  aloft: (
    <>
      {stars("#9fd8d0")}
      <Drifter top="16%" w={74} h={74} secs={80} skip={44} rest={12}>{cube(6, 20, 44, ["#3f7f80", "#58a49d", "#306467"])}</Drifter>
      <Drifter top="36%" w={62} h={62} secs={96} skip={22} rest={76} back>{cube(6, 18, 36, ["#5f4f9f", "#7f6dc4", "#493c7f"])}</Drifter>
      <Drifter top="52%" w={50} h={50} secs={110} skip={70} rest={40}>{cube(5, 14, 28, ["#8a6a48", "#ad8a62", "#6b5036"])}</Drifter>
    </>
  ),
  layers: [
    { id: "far", speed: 0.03, tile: 1000, height: 400, art: far, movers: <Mover x={412} y={72} w={16} h={16} move="blink" secs={5}><circle cx="8" cy="8" r="8" fill="#7edbb2" /></Mover> },
    {
      id: "mid", speed: 0.08, tile: 1100, height: 330, art: mid,
      movers: <><Mover x={280} y={236} w={20} h={20} move="blink" secs={4}><circle cx="10" cy="10" r="9" fill="#ffc981" /></Mover><Mover x={800} y={242} w={20} h={20} move="blink" secs={6} skip={2}><circle cx="10" cy="10" r="9" fill="#7edbb2" /></Mover></>,
    },
    { id: "near", speed: 0.17, tile: 1200, height: 210, art: near },
  ],
  landmarks,
  ornaments: [
    <g key="cube">{cube(5, 17, 27, GREEN)}</g>,
    <g key="gear"><path d={gear(24, 21, 8)} fill="#ffc981" {...thin} /><circle cx="24" cy="24" r="7" fill="#17224f" {...thin} /></g>,
    <g key="loop" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M39 17A17 17 0 1 0 41 28M41 6v13H28" stroke={INK} strokeWidth="13" /><path d="M39 17A17 17 0 1 0 41 28M41 6v13H28" stroke="#b49cf2" strokeWidth="6" /></g>,
  ],
};
