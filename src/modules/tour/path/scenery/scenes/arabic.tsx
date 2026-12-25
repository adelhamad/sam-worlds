// Yalla Arabic: warm Levantine rooftops, olive trees and laundry in the breeze.
import { hills, INK, outline, thin, windows } from "../draw";
import { Drifter, Mover } from "../Mover";
import { cloud, ground, stars, still } from "../pieces";
import type { Scene } from "../types";

const LIT = "#ffdc94";

/** Pointed-arch windows at the given spots. */
const arches = (spots: [number, number][], w: number, h: number) =>
  spots.map(([x, y]) => `M${x} ${y}v${-h * 0.6}q0-${h * 0.25} ${w / 2}-${h * 0.4}q${w / 2} ${h * 0.15} ${w / 2} ${h * 0.4}v${h * 0.6}z`).join("");

/** A gnarled olive tree standing on (x, y). */
const olive = (x: number, y: number, size: number, leaf: string, light: string, pen: object = {}) => (
  <g transform={`translate(${x} ${y}) scale(${size / 100})`}>
    <path d="M-12 0c8-16-6-24 0-44l8 10 8-12 4 14c-6 14 4 20 4 32z" fill="#7a5846" {...pen} />
    <path d="M-44-44c-8-18 8-30 20-26 2-20 34-24 42-8 18-6 34 10 26 26 4 14-12 22-24 16-10 8-24 8-32 0-14 6-28 4-32-8z" fill={leaf} {...pen} />
    <path d="M-26-54l10-6M-4-70l12-4M14-52l12-6M-8-46l10-4" stroke={light} strokeWidth="6" strokeLinecap="round" />
  </g>
);

const shirt = (fill: string) => <path d="M12 2l-10 8 6 9 5-3v26h24V16l5 3 6-9-10-8c-6 6-20 6-26 0z" fill={fill} {...thin} />;
const cloth = (fill: string, stripe: string) => <><path d="M2 2h40v44c-8 5-14-3-20 0s-14 4-20 0z" fill={fill} {...thin} /><path d="M3 16h38M3 28h38" stroke={stripe} strokeWidth="5" /></>;

const far = (
  <>
    <path d={hills(1000, 400, [220, 170, 210, 150, 200, 180, 140, 200])} fill="#6b4a72" />
    <path d="M120 400V250h60v-30h70v40h50v-60h64v50h60v-34h50v60h66v-86h54v70h70v-40h62v30h70v-54h60v64h60v140z" fill="#7d5470" />
    <path d="M200 220a35 30 0 0 1 50 0zM540 190a28 30 0 0 1 54 0zM796 236a32 28 0 0 1 60 0z" fill="#8a5f78" />
    <path d={arches([[134, 290], [204, 262], [320, 246], [376, 290], [500, 276], [556, 232], [566, 292], [690, 262], [824, 270]], 14, 26)} fill={LIT} opacity="0.4" />
  </>
);

const mid = (
  <>
    <path d={hills(1100, 330, [210, 180, 200, 190, 170, 190, 210, 200])} fill="#6f6a5e" />
    {olive(90, 200, 100, "#7c8a68", "#9aa883")}{olive(190, 206, 76, "#728160", "#9aa883")}
    <path d="M270 330V120h130v210zM400 330V170h110v160zM620 330V90h120v240zM740 330V150h140v180z" fill="#b07f6c" />
    <path d="M262 120h146v-12H262zM392 170h126v-12H392zM612 90h136V78H612zM732 150h156v-12H732z" fill="#c79680" />
    <path d="M300 108a35 34 0 0 1 70 0z" fill="#7f9a9c" />
    <path d={arches([[290, 190], [340, 190], [424, 232], [464, 232], [640, 160], [690, 160], [762, 216], [812, 216], [640, 230], [690, 230]], 26, 44)} fill={LIT} opacity="0.7" />
    <path d="M740 104C780 122 830 122 880 98" fill="none" stroke="#4a3354" strokeWidth="3" />
    {olive(990, 200, 110, "#7c8a68", "#9aa883")}
  </>
);

const near = (
  <>
    <path d="M0 60h330V34h230v26h300V40h180v20h160v170H0z" fill="#c98f70" {...outline} />
    <path d="M0 82h1200v148H0z" fill="#ae7560" />
    <path d={windows(20, 100, 14, 1, [56, 8], [28, 0])} fill="#c48a70" /><path d={windows(60, 136, 13, 1, [56, 8], [34, 0])} fill="#9a6455" />
    <path d={arches([[380, 156], [440, 156], [500, 156], [900, 156], [960, 156]], 34, 66)} fill="#ffd58c" stroke={INK} strokeWidth="4" opacity="0.8" />
    <path d="M70 60V-6M300 60V-6M70 0c70 16 160 16 230 0" fill="none" {...thin} />
    <g {...thin}><path d="M660 60l6-26h36l6 26z" fill="#b8604c" /><path d="M684 34c-16-6-22-20-16-30 8 4 14 12 16 20 0-12 6-22 16-26 4 14-2 28-16 36z" fill="#7f9a68" /><path d="M1090 60v-34h44v34z" fill="#8b9fae" /><path d="M1082 26h60" /></g>
  </>
);

const roof = ground("#d9a07c", "#a8705c");
const landmarks: Scene["landmarks"] = [
  {
    // a stone house with a dome
    art: (
      <>
        {roof}
        <path d="M42 146V74h116v72z" fill="#e8b890" {...outline} /><path d="M62 66a38 40 0 0 1 76 0z" fill="#6fa3a6" {...outline} /><path d="M34 76V64h132v12z" fill="#f3d0a8" {...outline} />
        <path d={arches([[88, 146]], 26, 48)} fill="#6b4256" {...outline} /><path d={arches([[56, 118], [128, 118]], 18, 28)} fill={LIT} {...thin} />
      </>
    ),
  },
  { art: <>{roof}{olive(100, 146, 142, "#93a676", "#c3d2a0", outline)}</> },
  {
    // laundry on the roof
    art: <>{roof}<path d="M26 146V34M174 146V34M26 42c50 14 98 14 148 0" fill="none" {...outline} /></>,
    movers: (
      <>
        <Mover x={34} y={46} w={48} h={48} move="sway" secs={4} pivot="50% 0">{shirt("#ff9f8a")}</Mover>
        <Mover x={82} y={52} w={44} h={52} move="sway" secs={4.6} skip={1} pivot="50% 0">{cloth("#fff1dc", "#7fb4b0")}</Mover>
        <Mover x={124} y={47} w={48} h={48} move="sway" secs={4.2} skip={2} pivot="50% 0">{shirt("#ffd58c")}</Mover>
      </>
    ),
  },
  {
    // the coffee pot and two cups
    art: (
      <>
        {roof}
        <path d="M66 134l10-58c-8-8-8-18-4-26h46c4 8 2 18-6 26l12 58z" fill="#e0a850" {...outline} /><path d="M72 58L46 42l6 26 20 14" fill="#e0a850" {...outline} /><path d="M118 62c26-4 32 40 2 52" fill="none" {...outline} strokeWidth="8" />
        <path d="M76 50l18-28 20 28z" fill="#c78a38" {...outline} /><circle cx="95" cy="20" r="6" fill="#ffd58c" {...thin} />
        <path d="M144 120h32l-6 24h-20z" fill="#fff1dc" {...outline} />
      </>
    ),
    movers: <Mover x={146} y={84} w={28} h={34} move="puff" secs={5}><path d="M10 30c-8-8 8-14 0-24M20 30c-8-8 8-14 0-24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></Mover>,
  },
];

export const arabicScene: Scene = {
  sky: "linear-gradient(#251d52 0%, #573260 40%, #96566a 70%, #c3836c 100%)",
  late: "linear-gradient(#12133c 0%, #2c2358 44%, #64416c 78%, #8a5a70 100%)",
  aloft: (
    <>
      {stars("#ffe9c8")}
      {still("10%", "20%", 150, 150, <><circle cx="75" cy="75" r="74" fill="#ffc27a" opacity="0.16" /><circle cx="75" cy="75" r="48" fill="#ffc888" opacity="0.6" /></>)}
      <Drifter top="17%" w={140} h={62} secs={110} skip={66} rest={56}>{cloud("#9a6a84", "#855a78")}</Drifter>
      <Drifter top="30%" w={90} h={34} secs={44} skip={16} rest={48}><path d="M4 18q10-12 18 0 8-12 18 0M34 8q8-10 14 0 6-10 14 0M56 24q8-10 14 0 6-10 14 0" fill="none" stroke="#ffe3c4" strokeWidth="4" strokeLinecap="round" /></Drifter>
    </>
  ),
  layers: [
    { id: "far", speed: 0.03, tile: 1000, height: 400, art: far },
    {
      id: "mid", speed: 0.08, tile: 1100, height: 330, art: mid,
      movers: <Mover x={790} y={112} w={44} h={50} move="sway" secs={5} pivot="50% 0"><g transform="scale(.8)">{cloth("#d8b0a0", "#8a6a80")}</g></Mover>,
    },
    {
      id: "near", speed: 0.17, tile: 1200, height: 230, art: near,
      movers: (
        <>
          <Mover x={94} y={5} w={48} h={48} move="sway" secs={4.4} pivot="50% 0">{shirt("#8fb8b4")}</Mover>
          <Mover x={164} y={10} w={44} h={48} move="sway" secs={5} skip={1.4} pivot="50% 0">{cloth("#f3dcc0", "#c9705e")}</Mover>
          <Mover x={230} y={6} w={48} h={48} move="sway" secs={4} skip={2.2} pivot="50% 0">{shirt("#e8b070")}</Mover>
        </>
      ),
    },
  ],
  landmarks,
  ornaments: [
    <g key="olive" {...thin}><path d="M4 30C16 26 30 18 42 4" fill="none" /><path d="M14 26C6 14 14 6 22 8c2 8-2 14-8 18zM26 18c12-2 18 6 16 12-8 2-14-4-16-12z" fill="#a9c07c" /><ellipse cx="17" cy="36" rx="7" ry="9" fill="#6f8a4c" /></g>,
    <g key="lantern" {...thin}><path d="M24 8V2" /><path d="M14 16l10-9 10 9z" fill="#e0a850" /><path d="M12 16h24l-4 22H16z" fill="#ffe3a0" /><path d="M24 16v22M13 26h22" /><path d="M14 38h20v6H14z" fill="#e0a850" /></g>,
    <path key="star" d="M24 3l6 9 11-5-5 11 9 6-9 6 5 11-11-5-6 9-6-9-11 5 5-11-9-6 9-6L7 7l11 5z" fill="#8fd0c8" {...thin} />,
  ],
};
