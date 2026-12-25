// Bonjour French: slate roofs, chimneys, street lamps and a tower far away.
import { hills, INK, outline, thin, windows } from "../draw";
import { Drifter, Mover } from "../Mover";
import { cloud, ground, lamp, stars, still, tree } from "../pieces";
import type { Scene } from "../types";

const LIT = "#ffdf9c";

/** The iron tower standing on (x, y), `size` tall. */
const tower = (x: number, y: number, size: number, iron: string, pen: object = {}) => (
  <g transform={`translate(${x} ${y}) scale(${size / 200})`} {...pen}>
    <path d="M-62 0C-34-40-20-90-8-176h16C20-90 34-40 62 0H34C28-26 14-34 0-34S-28-26-34 0z" fill={iron} />
    <path d="M-42-46h84v12h-84zM-26-96h52v10h-52zM-12-176h24v-10h-24zM-3-186h6v-22h-6z" fill={iron} />
  </g>
);

/** A town house with a slate mansard roof: [x, width, wall top]. */
const house = (x: number, w: number, top: number, floor: number, wall: string, slate: string, pen: object = {}) => (
  <g key={x} {...pen}>
    <path d={`M${x} ${floor}V${top}h${w}V${floor}z`} fill={wall} />
    <path d={`M${x - 5} ${top}l14-44h${w - 18}l14 44z`} fill={slate} />
    <path d={`M${x + w * 0.68} ${top - 44}v-22h16v22z`} fill="#a8685e" />
  </g>
);

const far = (
  <>
    <path d={hills(1000, 420, [300, 280, 300, 270, 296, 284, 270, 296])} fill="#454a80" />
    {tower(560, 300, 270, "#5a5c96")}
    <path d="M120 300v-60h30a40 44 0 0 1 80 0h30v60zM186 196v-20h8v20z" fill="#525590" />
    <path d="M0 420V320h70v-20h60v24h90v-30h70v40h80v-26h70v30h90v-34h80v26h70v-30h80v36h90v-26h70v24h50v86z" fill="#3e4378" />
    <path d={windows(20, 350, 40, 2, [7, 11], [17, 14], 3)} fill={LIT} opacity="0.35" />
  </>
);

const midHouses: [number, number, number][] = [[20, 130, 150], [156, 110, 176], [272, 140, 136], [418, 120, 166], [640, 140, 146], [786, 120, 172], [912, 150, 140]];
const mid = (
  <>
    {midHouses.map(([x, w, top]) => house(x, w, top, 330, "#8a7f9e", "#4f5a8a"))}
    <path d={midHouses.map(([x, w, top]) => windows(x + 16, top + 20, Math.floor((w - 20) / 28), 4, [13, 24], [15, 16], 4)).join("")} fill={LIT} opacity="0.55" />
    <path d={midHouses.map(([x, , top]) => `M${x + 28} ${top - 8}v-18a8 8 0 0 1 16 0v18z`).join("")} fill={LIT} opacity="0.7" />
    {tree(590, 250, 96, "#4d7a78", "#6a9a92", false)}
    <path d={hills(1100, 330, [250, 244, 250, 246, 252, 244, 250, 246])} fill="#47507e" />
  </>
);

const near = (
  <>
    <path d="M0 78h1200v142H0z" fill="#5b6694" /><path d="M0 78h1200" {...outline} />
    <path d={windows(0, 100, 15, 1, [62, 10], [18, 0])} fill="#6c78a8" /><path d={windows(40, 128, 14, 1, [62, 10], [18, 0])} fill="#505a86" />
    <path d="M0 78V46h330v32M0 46h330M20 46v32M50 46v32M80 46v32M110 46v32M140 46v32M170 46v32M200 46v32M230 46v32M260 46v32M290 46v32M318 46v32" fill="none" {...thin} />
    {lamp(420, 80, 100)}
    <g {...outline}>
      <path d="M560 78V22h200v56z" fill="#8a5f6c" /><path d="M548 28h224l-14-26H562z" fill="#d9707c" />
      <path d="M592 28L598 2h26l-3 26zM650 28V2h26v26zM706 28l-4-26h26l4 26z" fill="#f6e4dc" />
      <path d="M580 42h52v36h-52zM686 42h52v36h-52z" fill={LIT} />
    </g>
    {lamp(900, 80, 100)}
    {tree(1040, 80, 92, "#5a9184", "#8cc4b0")}{tree(1110, 80, 76, "#4f8478", "#8cc4b0")}
  </>
);

const paving = ground("#97a2cc", "#5f6a98");
const landmarks: Scene["landmarks"] = [
  { art: <>{paving}{tower(100, 146, 132, "#c9a0b4", outline)}</> },
  {
    // the corner café
    art: (
      <>
        {paving}
        <path d="M40 146V58h120v88z" fill="#e8c8b4" {...outline} /><path d="M34 58l14-34h104l14 34z" fill="#6478ae" {...outline} />
        <path d="M52 146v-42h44v42zM108 134v-30h40v30z" fill={LIT} {...outline} />
        <path d="M30 98l12-26h116l12 26c-9 8-15 8-23 0-8 8-15 8-23 0-9 8-16 8-24 0-8 8-15 8-23 0-9 8-16 8-24 0-8 8-15 8-23 0z" fill="#e2747c" {...outline} />
        <path d="M66 73l-8 26M100 73v26M134 73l8 26" stroke="#fff1e4" strokeWidth="9" />
        <path d="M120 24V6h14v18z" fill="#b8706a" {...outline} />
      </>
    ),
    movers: <Mover x={114} y={-24} w={28} h={28} move="puff" secs={7}><circle cx="14" cy="14" r="11" fill="#d5cfe4" /></Mover>,
  },
  { art: <>{paving}{lamp(66, 146, 124)}<path d="M96 118h76M104 118v28M164 118v28M96 100h76" fill="none" {...outline} strokeWidth="9" /><path d="M96 118h76M96 100h76" stroke="#8cc4a4" strokeWidth="3" /></> },
  {
    // bread, fresh from the bakery
    art: (
      <>
        {paving}
        <path d="M62 92L52 24c8-14 18-10 20 0l12 66zM92 92l-2-78c8-12 20-10 20 2l2 76zM120 92l14-68c10-10 20-4 18 8l-14 62z" fill="#e8a95c" {...outline} />
        <path d="M60 40l12-6M64 58l12-6M94 34l12-4M95 54l12-4M134 44l12 0M130 62l12 0" {...thin} stroke="#fbe0ae" />
        <path d="M44 88h112l-14 58H58z" fill="#b87a52" {...outline} /><path d="M50 106h100M54 126h92" {...thin} />
      </>
    ),
  },
];

export const frenchScene: Scene = {
  sky: "linear-gradient(#1a2056 0%, #3a3b7e 42%, #6f5a92 72%, #a87a9a 100%)",
  late: "linear-gradient(#0f1440 0%, #23286a 44%, #474586 100%)",
  aloft: (
    <>
      {stars("#fff0e0")}
      {still("12%", "15%", 90, 90, <path d="M54 8a39 39 0 1 0 28 54A33 33 0 0 1 54 8z" fill="#ffeabf" opacity="0.8" />)}
      <Drifter top="19%" w={160} h={70} secs={100} skip={48} rest={50}>{cloud("#8580b4", "#706ba2")}</Drifter>
      <Drifter top="36%" w={100} h={44} secs={130} skip={30} rest={8}><g transform="scale(.62)">{cloud("#8580b4", "#706ba2")}</g></Drifter>
    </>
  ),
  layers: [
    { id: "far", speed: 0.03, tile: 1000, height: 420, art: far, movers: <Mover x={546} y={12} w={28} h={28} move="blink" secs={5}><circle cx="14" cy="14" r="13" fill="#ffe9b0" opacity="0.35" /><circle cx="14" cy="14" r="5" fill="#ffe9b0" /></Mover> },
    {
      id: "mid", speed: 0.08, tile: 1100, height: 330, art: mid,
      movers: <><Mover x={360} y={36} w={34} h={34} move="puff"><circle cx="17" cy="17" r="13" fill="#9a94bc" /></Mover><Mover x={1006} y={40} w={34} h={34} move="puff" skip={4}><circle cx="17" cy="17" r="13" fill="#9a94bc" /></Mover></>,
    },
    { id: "near", speed: 0.17, tile: 1200, height: 220, art: near },
  ],
  landmarks,
  ornaments: [
    <g key="tower" strokeWidth="13">{tower(24, 45, 41, "#ffd0dc", { stroke: INK, strokeWidth: 13, strokeLinejoin: "round", paintOrder: "stroke" })}</g>,
    <g key="croissant" {...thin}><path d="M4 34C2 14 16 5 26 7c12 1 20 12 18 27-4 4-9 2-10-4-2-8-6-10-11-10s-8 4-9 11c-1 6-7 8-10 3z" fill="#f0b668" /><path d="M15 12l5 9M29 8l-3 12M40 17l-8 7" /></g>,
    <g key="beret" {...thin}><path d="M4 28C2 14 14 8 26 9c14 0 20 9 18 17-1 8-10 10-20 10S6 36 4 28z" fill="#e2747c" /><path d="M25 9l3-6" /><path d="M10 32c8 5 20 5 29 0v6c-9 5-21 5-29 0z" fill="#b8505e" /></g>,
  ],
};
