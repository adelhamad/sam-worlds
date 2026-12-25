// World Tour: up in the open sky, over sea and far-off places. Also the scene
// of any course that has none of its own.
import { hills, INK, outline, thin } from "../draw";
import { Drifter, Mover } from "../Mover";
import { cloud, ground, pennant, stars, still, tree } from "../pieces";
import type { Scene } from "../types";

const balloon = (a: string, b: string) => (
  <>
    <path d="M60 128C20 96 6 74 6 52a54 50 0 0 1 108 0c0 22-14 44-54 76z" fill={a} {...outline} />
    <path d="M60 128C40 96 32 74 32 52 32 22 44 2 60 2s28 20 28 50c0 22-8 44-28 76z" fill={b} {...outline} />
    <path d="M48 126l4 18M72 126l-4 18" {...thin} />
    <path d="M46 142h28l-4 20H50z" fill="#b87a48" {...outline} />
    <path d="M20 46c0-14 8-24 18-30" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.6" />
  </>
);

const plane = (
  <>
    <path d="M8 22l14 2 12 12h30L52 8h12l24 28h26c10 0 16 5 16 10s-6 9-16 9H34C20 55 12 40 8 22z" fill="#dfe8ff" {...thin} />
    <path d="M58 48h30L66 72H54z" fill="#8fa9ea" {...thin} />
    <path d="M94 42h16" stroke={INK} strokeWidth="4" strokeLinecap="round" />
  </>
);

const far = (
  <>
    <path d={hills(1000, 400, [260, 190, 250, 170, 240, 210, 180, 250])} fill="#33508c" />
    <path d="M330 246L420 120 510 246zM600 260l70-100 74 100z" fill="#3a5a98" />
    <path d="M420 120l-28 40 18-6 12 12 14-10 14 4zM670 160l-20 28 14-4 10 8 12-8 8 2z" fill="#a9bfe8" opacity="0.8" />
    <path d={hills(1000, 400, [300, 286, 300, 290, 304, 288, 300, 292])} fill="#2f5f94" />
  </>
);

const mid = (
  <>
    <path d={hills(1100, 320, [186, 178, 188, 180, 190, 176, 186, 180])} fill="#2c6c9c" />
    <g>
      <path d="M150 196c30-60 70-74 110-74s96 20 120 74z" fill="#3f8a72" />
      {tree(230, 136, 56, "#54a383", "#7cc4a2", false)}{tree(290, 134, 44, "#4a9677", "#7cc4a2", false)}
      <path d="M760 200c40-34 80-44 130-44s80 14 110 44z" fill="#d8b67e" />
      <path d="M880 160c-2-30 4-54 14-68" fill="none" stroke="#7a5638" strokeWidth="9" strokeLinecap="round" />
      <path d="M894 92c-18-14-36-8-42 8 14-6 26-6 42-8zM894 92c16-16 36-12 44 4-14-6-28-6-44-4zM894 92c-4-20 8-32 24-32-8 10-14 18-24 32zM894 92c-16 2-24 14-22 28 6-12 14-20 22-28z" fill="#54a383" />
      <path d="M520 196v-54h34v54zM514 142h46l-8-20h-30z" fill="#c9d3ee" /><path d="M520 160h34v14h-34z" fill="#e2747c" />
    </g>
    <path d={hills(1100, 320, [214, 206, 216, 208, 218, 206, 214, 208])} fill="#28628f" />
  </>
);

const near = (
  <>
    <path d="M0 48Q50 22 100 48T200 48 300 48 400 48 500 48 600 48 700 48 800 48 900 48 1000 48 1100 48 1200 48V220H0z" fill="#2f7fb0" stroke={INK} strokeWidth="4" />
    <path d="M0 92Q60 72 120 92T240 92 360 92 480 92 600 92 720 92 840 92 960 92 1080 92 1200 92V220H0z" fill="#2a6f9e" />
    <path d="M0 140Q75 122 150 140T300 140 450 140 600 140 750 140 900 140 1050 140 1200 140V220H0z" fill="#245f8c" />
    <path d="M120 66q20-9 40 0M430 70q20-9 40 0M860 66q20-9 40 0M260 114q24-9 48 0M700 116q24-9 48 0M1040 112q24-9 48 0" fill="none" stroke="#8fd0e8" strokeWidth="5" strokeLinecap="round" opacity="0.6" />
  </>
);

const boat = (
  <>
    <path d="M10 70h100L94 98H28z" fill="#e2747c" {...outline} />
    <path d="M58 70V6" {...outline} /><path d="M64 10c26 12 36 34 38 52H64z" fill="#fff1dc" {...outline} /><path d="M52 22C36 34 26 48 22 62h30z" fill="#ffd166" {...outline} />
  </>
);

const isle = ground("#6fbf8e", "#3f7d6a");
const landmarks: Scene["landmarks"] = [
  {
    art: <>{isle}<path d="M74 146l8-92h36l8 92z" fill="#fff1dc" {...outline} /><path d="M80 82h40l2 24H78z" fill="#e2747c" {...outline} /><path d="M78 54V34h44v20z" fill="#ffe39a" {...outline} /><path d="M70 36l30-26 30 26z" fill="#e2747c" {...outline} /></>,
    movers: <Mover x={78} y={34} w={44} h={20} move="blink" secs={4}><path d="M2 2h40v16H2z" fill="#fff" /></Mover>,
  },
  {
    // the globe on its stand
    art: (
      <>
        {isle}
        <path d="M70 146h60M100 146v-18" {...outline} strokeWidth="12" /><path d="M138 26a62 62 0 0 1-76 98" fill="none" {...outline} strokeWidth="12" /><path d="M138 26a62 62 0 0 1-76 98" fill="none" stroke="#ffd166" strokeWidth="5" />
        <circle cx="96" cy="72" r="46" fill="#5fa8e0" {...outline} />
        <path d="M64 50c14-12 26-6 30 4s-8 16-6 26-14 8-20-4-10-18-4-26zM108 34c16 2 28 14 32 30-10 4-20 0-24-10s-12-10-8-20zM104 88c10-8 24-4 28 4-4 10-12 16-20 20-8-6-14-16-8-24z" fill="#74c98f" {...thin} />
      </>
    ),
  },
  {
    art: (
      <>
        {isle}
        <path d="M40 146L100 50l60 96z" fill="#8a97cc" {...outline} /><path d="M78 86l22-36 22 36-12-4-10 10-10-10z" fill="#fff" {...outline} /><path d="M100 50V18" {...outline} />
      </>
    ),
    movers: <Mover x={101} y={14} w={44} h={30} move="flag">{pennant("#ff9f6e")}</Mover>,
  },
  {
    // suitcase ready to go
    art: (
      <>
        {isle}
        <path d="M80 62V44h40v18" fill="none" {...outline} strokeWidth="9" />
        <path d="M36 146V62h128v84z" fill="#d98a5a" {...outline} /><path d="M56 62v84M144 62v84" {...outline} strokeWidth="6" stroke="#8a4f38" />
        <circle cx="86" cy="90" r="14" fill="#ffd166" {...thin} /><path d="M104 108l26-8 6 20-26 8z" fill="#74c98f" {...thin} />
      </>
    ),
  },
];

export const tourScene: Scene = {
  sky: "linear-gradient(#17265e 0%, #2a4688 44%, #47699f 76%, #6c86ae 100%)",
  late: "linear-gradient(#141a4c 0%, #363a7c 42%, #7a5a8c 74%, #b27a84 100%)",
  aloft: (
    <>
      {stars()}
      {still("70%", "26%", 130, 130, <><circle cx="65" cy="65" r="64" fill="#ffe6a8" opacity="0.16" /><circle cx="65" cy="65" r="40" fill="#ffe0a0" opacity="0.6" /></>)}
      <Drifter top="14%" w={170} h={74} secs={90} skip={34} rest={4}>{cloud("#7d9cc9", "#6a88b8")}</Drifter>
      <Drifter top="40%" w={110} h={48} secs={120} skip={84} rest={70}><g transform="scale(.7)">{cloud("#7896c4", "#6583b2")}</g></Drifter>
      <Drifter top="24%" w={76} h={104} secs={84} skip={20} rest={12}><g transform="scale(.63)" opacity="0.92">{balloon("#d9707c", "#f0c274")}</g></Drifter>
      <Drifter top="33%" w={92} h={56} secs={48} skip={8} rest={60} move="none"><g transform="scale(.68)" opacity="0.8">{plane}</g></Drifter>
    </>
  ),
  layers: [
    { id: "far", speed: 0.03, tile: 1000, height: 400, art: far },
    { id: "mid", speed: 0.08, tile: 1100, height: 320, art: mid },
    { id: "near", speed: 0.17, tile: 1200, height: 220, art: near, movers: <Mover x={560} y={-46} w={120} h={100} move="sway" secs={5} pivot="50% 90%">{boat}</Mover> },
  ],
  landmarks,
  ornaments: [
    <g key="balloon" transform="translate(6 0) scale(.3)">{balloon("#ff8a8f", "#ffe0a0")}</g>,
    <g key="plane" transform="translate(0 10) scale(.36)" strokeWidth="6">{plane}</g>,
    <g key="compass" {...thin}><circle cx="24" cy="24" r="20" fill="#fff4d8" /><path d="M24 9l6 15H18z" fill="#ff6e6e" /><path d="M24 39l6-15H18z" fill="#8fa9ea" /></g>,
  ],
};
