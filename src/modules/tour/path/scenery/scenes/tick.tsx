// Tick Tock: a town of clock towers with its gears showing.
import { gear, hills, INK, outline, skyline, thin, windows } from "../draw";
import { Drifter, Mover } from "../Mover";
import { cloud, ground, stars, still } from "../pieces";
import type { Scene } from "../types";

const LIT = "#ffe0a0";

/** A clock face centred on (x, y). The minute hand is a Mover on top. */
const face = (x: number, y: number, r: number, paper: string, pen: object = {}) => (
  <g transform={`translate(${x} ${y}) scale(${r / 40})`} {...pen}>
    <circle r="40" fill={paper} />
    <path d="M0-33v7M0 33v-7M-33 0h7M33 0h-7M0 0l16 10" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
  </g>
);
/** A minute hand in its own square box, turning around the middle. */
const hand = (x: number, y: number, r: number, secs: number) => (
  <Mover x={x - r} y={y - r} w={80} h={80} move="spin" secs={secs}>
    <path d="M40 42V12" stroke={INK} strokeWidth="6" strokeLinecap="round" /><circle cx="40" cy="40" r="5" fill={INK} />
  </Mover>
);
const cog = (size: number, teeth: number, fill: string, hole: string, pen: object = {}) => (
  <><path d={gear(size / 2, size / 2 - 2, teeth)} fill={fill} {...pen} /><circle cx={size / 2} cy={size / 2} r={size * 0.17} fill={hole} {...pen} /></>
);

const far = (
  <>
    <path d={skyline(400, [[90, 270], [70, 220], [110, 290], [80, 190], [120, 260], [70, 310], [100, 230], [90, 290], [70, 180], [110, 270], [90, 300]])} fill="#3a3166" />
    <path d="M350 190l40-70 40 70zM730 180l35-80 35 80zM90 220l35-44 35 44z" fill="#3a3166" />
    <path d={[windows(364, 220, 3, 5, [9, 14], [9, 14], 3), windows(744, 210, 3, 6, [9, 14], [8, 14], 4), windows(548, 262, 4, 4, [9, 14], [10, 14], 3)].join("")} fill={LIT} opacity="0.3" />
  </>
);

const mid = (
  <>
    <path d={skyline(330, [[130, 210], [110, 160], [150, 230], [120, 180], [160, 240], [130, 170], [140, 220], [160, 190]])} fill="#4c3a6e" />
    <path d="M130 160l55-46 55 46zM390 180l60-50 60 50zM670 170l65-52 65 52z" fill="#5f4680" />
    <g fill="#6d5290"><path d="M270 240V60h70v180z" /><path d="M260 62l45-62 45 62z" /><path d="M850 240V40h84v200z" /><path d="M838 42l54-66 54 66z" /></g>
    {face(305, 100, 27, "#e8d6b0")}{face(892, 92, 33, "#e8d6b0")}
    <path d={[windows(150, 184, 3, 4, [12, 16], [14, 14], 3), windows(410, 200, 4, 3, [12, 16], [14, 14], 4), windows(690, 190, 4, 4, [12, 16], [14, 14], 3), windows(290, 150, 1, 3, [28, 14], [0, 14])].join("")} fill={LIT} opacity="0.45" />
  </>
);

const near = (
  <>
    <path d="M0 52h1200v168H0z" fill="#59406f" />
    <path d="M0 52h1200" {...outline} /><path d="M0 74h1200" {...thin} />
    <path d="M0 52h1200v22H0z" fill="#7a5a86" />
    <g opacity="0.85">
      {[[180, 150, 64, 12], [264, 176, 34, 8], [560, 152, 70, 13], [900, 160, 58, 11], [980, 142, 32, 8]].map(([x, y, r, teeth]) => (
        <g key={x} transform={`translate(${x - r} ${y - r})`}>{cog(r * 2, teeth, "#8a6a78", "#4a355f", { stroke: "#3a2a52", strokeWidth: 4 })}</g>
      ))}
    </g>
    <path d={hills(1200, 60, [52, 52, 52])} fill="none" />
    <g fill="#caa06a" {...thin}>{[60, 380, 720, 1100].map((x) => <circle key={x} cx={x} cy="63" r="6" />)}</g>
  </>
);

const plaza = ground("#a5849e", "#6b4f7c");
const landmarks: Scene["landmarks"] = [
  {
    // the clock tower
    art: (
      <>
        {plaza}
        <path d="M66 146V46h68v100z" fill="#c9895c" {...outline} /><path d="M54 48l46-52 46 52z" fill="#5f8fb0" {...outline} />
        <path d="M88 146v-26a12 12 0 0 1 24 0v26z" fill="#4a355f" {...outline} />
        {face(100, 76, 24, "#fff4d8", outline)}
      </>
    ),
    movers: hand(100, 76, 40, 30),
  },
  {
    // gears on a stand
    art: <>{plaza}<path d="M60 146l16-30h48l16 30z" fill="#7a5a86" {...outline} /><path d="M100 118V70" {...outline} strokeWidth="10" /></>,
    movers: (
      <>
        <Mover x={44} y={12} w={96} h={96} move="spin" secs={26}>{cog(96, 10, "#f0b95e", "#4a355f", outline)}</Mover>
        <Mover x={128} y={68} w={54} h={54} move="unspin" secs={14.6}>{cog(54, 7, "#7fc4c0", "#4a355f", outline)}</Mover>
      </>
    ),
  },
  {
    // alarm clock
    art: (
      <>
        {plaza}
        <path d="M68 132l-14 16M132 132l14 16" {...outline} strokeWidth="11" />
        <path d="M42 54a24 24 0 0 1 38-22zM158 54a24 24 0 0 0-38-22z" fill="#f0b95e" {...outline} />
        <path d="M100 34V20M90 20h20" {...outline} />
        <circle cx="100" cy="90" r="54" fill="#ee7d6c" {...outline} />
        {face(100, 90, 41, "#fff4d8", outline)}
      </>
    ),
    movers: hand(100, 90, 40, 40),
  },
  {
    // hourglass
    art: (
      <>
        {plaza}
        <path d="M66 132c0-34 28-36 28-52s-28-18-28-52h68c0 34-28 36-28 52s28 18 28 52z" fill="#cfe4f2" {...outline} />
        <path d="M76 48h48c-4 14-16 20-24 30-8-10-20-16-24-30zM74 132c2-16 16-20 26-24 10 4 24 8 26 24z" fill="#f0b95e" />
        <path d="M100 78v30" stroke="#f0b95e" strokeWidth="5" />
        <path d="M54 28V14h92v14zM54 146v-14h92v14z" fill="#a8684a" {...outline} />
      </>
    ),
  },
];

export const tickScene: Scene = {
  sky: "linear-gradient(#1e1a4c 0%, #40306c 42%, #75507e 72%, #a66f78 100%)",
  late: "linear-gradient(#100f36 0%, #241f58 46%, #4a3a74 100%)",
  aloft: (
    <>
      {stars("#ffe9c8")}
      {still("64%", "13%", 150, 150, <g opacity="0.55"><circle cx="75" cy="75" r="74" fill="#ffe6b0" opacity="0.25" /><circle cx="75" cy="75" r="50" fill="#ffe6b0" /></g>)}
      <Drifter top="22%" w={150} h={66} secs={100} skip={40} rest={6}>{cloud("#8a6e9c", "#765b8a")}</Drifter>
      <Drifter top="38%" w={96} h={42} secs={130} skip={90} rest={70}><g transform="scale(.6)">{cloud("#8a6e9c", "#765b8a")}</g></Drifter>
    </>
  ),
  layers: [
    { id: "far", speed: 0.03, tile: 1000, height: 400, art: far },
    {
      id: "mid", speed: 0.08, tile: 1100, height: 330, art: mid,
      movers: (
        <>
          {hand(305, 100, 40, 48)}{hand(892, 92, 40, 60)}
          <Mover x={500} y={104} w={96} h={96} move="spin" secs={50}>{cog(96, 11, "#7d5f86", "#4c3a6e")}</Mover>
          <Mover x={578} y={76} w={56} h={56} move="unspin" secs={29}>{cog(56, 7, "#6b5290", "#4c3a6e")}</Mover>
        </>
      ),
    },
    { id: "near", speed: 0.17, tile: 1200, height: 220, art: near },
  ],
  landmarks,
  ornaments: [
    <g key="clock">{face(24, 24, 20, "#fff4d8", { stroke: INK, strokeWidth: 6 })}<path d="M24 24V13" stroke={INK} strokeWidth="3" strokeLinecap="round" /></g>,
    <g key="gear">{cog(48, 8, "#f0b95e", "#4a355f", thin)}</g>,
    <g key="glass" {...thin}><path d="M13 40c0-12 9-12 9-17S13 18 13 7h22c0 11-9 11-9 16s9 5 9 17z" fill="#cfe4f2" /><path d="M9 3h30v5H9zM9 39h30v5H9z" fill="#a8684a" /></g>,
  ],
};
