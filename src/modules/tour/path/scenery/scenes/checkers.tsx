// Checkers Club: a picnic in the garden at the end of a warm day.
import { hills, INK, outline, thin } from "../draw";
import { Drifter, Mover } from "../Mover";
import { cloud, ground, stars, still, tree } from "../pieces";
import type { Scene } from "../types";

const flower = (x: number, y: number, size: number, petal: string) => (
  <g transform={`translate(${x} ${y}) scale(${size / 20})`}>
    <path d="M0 0v26M0 18c6-8 10-8 12-6" fill="none" stroke="#2c6a50" strokeWidth="4" strokeLinecap="round" />
    <path d="M0-14a7 7 0 0 1 9 7 7 7 0 0 1-3 12 7 7 0 0 1-12 0 7 7 0 0 1-3-12 7 7 0 0 1 9-7z" fill={petal} stroke={INK} strokeWidth="3" />
    <circle cx="0" cy="-3" r="4" fill="#ffd166" />
  </g>
);

const butterfly = (wing: string) => (
  <>
    <path d="M24 22C12-2-2 6 4 20c-6 14 12 18 20 4 8 14 26 10 20-4 6-14-8-22-20 2z" fill={wing} {...thin} />
    <path d="M24 12v20" {...outline} />
  </>
);

const far = (
  <>
    <path d={hills(1000, 380, [200, 150, 190, 220, 160, 190, 140, 180])} fill="#3b5a78" />
    {tree(140, 190, 90, "#44697f", "#547d90", false)}
    {tree(210, 200, 66, "#3f6379", "#547d90", false)}
    {tree(640, 200, 80, "#44697f", "#547d90", false)}
    {tree(850, 166, 96, "#44697f", "#547d90", false)}
    <path d={hills(1000, 380, [270, 240, 262, 284, 250, 270, 236, 254])} fill="#34626c" />
  </>
);

const fence = Array.from({ length: 10 }, (_, i) => `M${420 + i * 34} 190v-52l9-12 9 12v52z`).join("");
const mid = (
  <>
    <path d={hills(1100, 320, [170, 130, 160, 180, 150, 120, 150, 170])} fill="#3a7566" />
    {tree(150, 160, 130, "#4a9276", "#69b391", false)}
    {tree(270, 164, 96, "#418569", "#69b391", false)}
    <path d={`${fence}M410 148h350v9H410zM410 172h350v9H410z`} fill="#c7c3d6" />
    {tree(900, 146, 120, "#4a9276", "#69b391", false)}
    <g fill="#e58a9c"><circle cx="130" cy="72" r="7" /><circle cx="168" cy="96" r="7" /><circle cx="196" cy="62" r="7" /><circle cx="890" cy="66" r="7" /><circle cx="926" cy="90" r="7" /></g>
    <path d={hills(1100, 320, [232, 206, 220, 238, 216, 196, 214, 230])} fill="#336a5c" />
  </>
);

const checks: string[] = [];
for (let i = 0; i < 10; i += 1) for (let row = 0; row < 3; row += 1) if ((i + row) % 2 === 0) checks.push(`M${500 + i * 34 - row * 12} ${86 + row * 26}h34l-12 26h-34z`);
const near = (
  <>
    <path d={hills(1200, 220, [48, 30, 52, 60, 40, 32])} fill="#4c9a72" stroke={INK} strokeWidth="4" />
    <path d={hills(1200, 220, [90, 76, 96, 104, 84, 74])} fill="#418763" />
    <path d="M500 86h340l-36 78H464z" fill="#f4e9e4" {...outline} />
    <path d={checks.join("")} fill="#dd6d74" />
    <path d="M700 88c-4-36 60-36 56 0" fill="none" {...outline} strokeWidth="9" stroke="#8a5a3a" />
    <path d="M684 84h88l-8 44h-72z" fill="#c98a4e" {...outline} />
    <path d="M688 100h80M690 114h76" fill="none" {...thin} />
    <circle cx="570" cy="112" r="17" fill="#d64b57" {...thin} /><circle cx="608" cy="124" r="17" fill="#463e72" {...thin} />
    {flower(110, 66, 22, "#ff9fb4")}{flower(160, 78, 18, "#fff1f4")}{flower(330, 76, 22, "#b9a3ff")}{flower(960, 74, 22, "#fff1f4")}{flower(1010, 66, 18, "#ff9fb4")}{flower(1110, 78, 22, "#ffc27a")}
  </>
);

const lawn = ground("#67b883", "#3c7c5c");
const landmarks: Scene["landmarks"] = [
  {
    // a stack of checkers
    art: (
      <>
        {lawn}
        {[0, 1, 2, 3].map((i) => (
          <g key={i} {...outline}>
            <path d={`M56 ${128 - i * 22}v14a44 14 0 0 0 88 0v-14z`} fill={i % 2 ? "#4b4380" : "#c23d4c"} />
            <ellipse cx="100" cy={128 - i * 22} rx="44" ry="14" fill={i % 2 ? "#6f66ad" : "#ee6573"} />
          </g>
        ))}
        <path d="M84 60l-3-16 10 6 9-12 9 12 10-6-3 16z" fill="#ffd166" {...thin} />
      </>
    ),
  },
  {
    // the picnic basket
    art: (
      <>
        {lawn}
        <path d="M58 90c-4-70 88-70 84 0" fill="none" {...outline} strokeWidth="15" /><path d="M58 90c-4-70 88-70 84 0" fill="none" stroke="#d99a5c" strokeWidth="7" />
        <path d="M40 90h120l-12 56H52z" fill="#d99a5c" {...outline} />
        <path d="M46 108h108M50 126h100M76 92l6 54M100 92v54M124 92l-6 54" fill="none" {...thin} />
        <path d="M92 92h62l-10 34-14-12-12 18-10-20z" fill="#ee6573" {...outline} />
      </>
    ),
  },
  { art: <>{lawn}{tree(100, 146, 138, "#58b07d", "#9ce0ae")}<g fill="#ee6573" {...thin}><circle cx="78" cy="68" r="8" /><circle cx="120" cy="52" r="8" /><circle cx="118" cy="86" r="8" /></g></>, movers: <Mover x={148} y={34} w={48} h={44} move="bob" secs={4}>{butterfly("#ffc27a")}</Mover> },
  {
    // parasol and table
    art: (
      <>
        {lawn}
        <path d="M100 40v106" {...outline} strokeWidth="9" />
        <path d="M22 74C30 26 64 12 100 12s70 14 78 62c-14-10-26-10-39 0-13-10-26-10-39 0-13-10-26-10-39 0-13-10-25-10-39 0z" fill="#fff1e2" {...outline} />
        <path d="M61 74c0-34 14-56 39-62 25 6 39 28 39 62-13-10-26-10-39 0-13-10-26-10-39 0z" fill="#ee6573" {...outline} />
        <path d="M54 112h92v11H54z" fill="#d99a5c" {...outline} /><path d="M66 123l-6 22M134 123l6 22" {...outline} />
      </>
    ),
  },
];

export const checkersScene: Scene = {
  sky: "linear-gradient(#1d2a5c 0%, #3b4584 40%, #75608f 70%, #b0788a 100%)",
  late: "linear-gradient(#10183f 0%, #233064 45%, #44527f 100%)",
  aloft: (
    <>
      {stars("#ffe9d0")}
      {still("66%", "24%", 140, 140, <><circle cx="70" cy="70" r="69" fill="#ffd0a0" opacity="0.16" /><circle cx="70" cy="70" r="46" fill="#ffcf9e" opacity="0.6" /></>)}
      <Drifter top="15%" w={150} h={66} secs={90} skip={26} rest={10}>{cloud("#8d83b4", "#776d9f")}</Drifter>
      <Drifter top="46%" w={42} h={38} secs={46} skip={20} rest={72} back><g transform="scale(.8)">{butterfly("#ff9fb4")}</g></Drifter>
    </>
  ),
  layers: [
    { id: "far", speed: 0.03, tile: 1000, height: 380, art: far },
    { id: "mid", speed: 0.08, tile: 1100, height: 320, art: mid },
    { id: "near", speed: 0.17, tile: 1200, height: 220, art: near, movers: <Mover x={250} y={4} w={48} h={44} move="bob" secs={3.6}>{butterfly("#b9a3ff")}</Mover> },
  ],
  landmarks,
  ornaments: [
    <g key="disc" {...thin}><path d="M4 22v10a20 10 0 0 0 40 0V22z" fill="#c23d4c" /><ellipse cx="24" cy="21" rx="20" ry="10" fill="#ee6573" /><ellipse cx="24" cy="21" rx="11" ry="5" fill="none" /></g>,
    <g key="flower" transform="translate(24 24) scale(1.5)"><path d="M0-14a7 7 0 0 1 9 7 7 7 0 0 1-3 12 7 7 0 0 1-12 0 7 7 0 0 1-3-12 7 7 0 0 1 9-7z" fill="#ffb3c4" stroke={INK} strokeWidth="2" /><circle cx="0" cy="-3" r="4" fill="#ffd166" stroke={INK} strokeWidth="1.5" /></g>,
    <g key="fly">{butterfly("#ffc27a")}</g>,
  ],
};
