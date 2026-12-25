// Spy School: city roofs at night, searchlights and a passing blimp.
import { INK, outline, skyline, thin, windows } from "../draw";
import { Drifter, Mover } from "../Mover";
import { ground, lamp, stars, still } from "../pieces";
import type { Scene } from "../types";

const LIT = "#ffd98a";

const blimp = (
  <>
    <path d="M150 34l34-18v52l-34-18z" fill="#54468c" {...thin} />
    <ellipse cx="86" cy="42" rx="78" ry="32" fill="#7a68b8" {...thin} />
    <path d="M14 34C50 22 120 22 160 34" fill="none" stroke="#a594dd" strokeWidth="6" strokeLinecap="round" />
    <path d="M62 72h48l-8 16H70z" fill="#3b3270" {...thin} />
    <path d="M74 77h8v6h-8zM90 77h8v6h-8z" fill={LIT} />
  </>
);

const beam = <path d="M52 400L0 0h110L58 400z" fill="url(#tsc-beam)" />;
const beamPaint = (
  <defs>
    <linearGradient id="tsc-beam" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stopColor="#ffe9b0" stopOpacity="0.5" />
      <stop offset="1" stopColor="#ffe9b0" stopOpacity="0" />
    </linearGradient>
  </defs>
);

const far = (
  <>
    <path d={skyline(400, [[70, 230], [60, 170], [90, 250], [50, 120], [80, 200], [70, 270], [90, 160], [60, 220], [80, 100], [60, 240], [90, 190], [60, 260], [80, 210], [60, 230]])} fill="#252a63" />
    <path d="M245 120V70M270 120V96M620 100V40M610 60h20" fill="none" stroke="#252a63" strokeWidth="6" />
    <path d={[windows(84, 190, 3, 7, [8, 12], [8, 14], 3), windows(230, 140, 2, 9, [8, 12], [10, 14], 4), windows(434, 180, 4, 8, [8, 12], [9, 14], 3), windows(586, 122, 4, 10, [8, 12], [9, 14], 4), windows(724, 212, 4, 6, [8, 12], [9, 14], 3)].join("")} fill={LIT} opacity="0.35" />
  </>
);

const mid = (
  <>
    <path d={skyline(320, [[110, 150], [90, 90], [120, 180], [100, 60], [130, 140], [90, 200], [120, 110], [100, 170], [140, 80], [100, 150]])} fill="#1c1f52" />
    <path d="M110 90l45-40 45 40zM320 60h100v-14H320zM860 80l70-34 70 34z" fill="#1c1f52" />
    <g fill="#161845">
      <path d="M470 140v-46h54v46M476 94l21-22 21 22zM478 140v14M516 140v14" />
      <path d="M680 110v-24h34v24zM1040 150v-30h16v30z" />
    </g>
    <path d={[windows(20, 176, 4, 5, [12, 16], [11, 14], 3), windows(126, 112, 3, 7, [12, 16], [12, 14], 4), windows(338, 84, 3, 8, [12, 16], [14, 14], 3), windows(442, 166, 5, 5, [12, 16], [11, 14], 4), windows(662, 134, 4, 6, [12, 16], [13, 14], 3), windows(878, 104, 5, 7, [12, 16], [12, 14], 4)].join("")} fill={LIT} opacity="0.5" />
  </>
);

const near = (
  <>
    <path d="M0 74h180v-28h20v28h200l60-46 60 46h170V52h18v22h200l50-38 50 38h192v156H0z" fill="#2b2a66" {...outline} />
    <path d="M0 92h1200M460 30v44M958 38v36" fill="none" stroke={INK} strokeWidth="4" />
    <path d="M0 92h1200v138H0z" fill="#232257" />
    <path d={[windows(60, 118, 4, 1, [26, 38], [34, 0]), windows(420, 118, 4, 1, [26, 38], [34, 0], 3), windows(820, 118, 5, 1, [26, 38], [34, 0], 4)].join("")} fill={LIT} opacity="0.6" stroke={INK} strokeWidth="4" />
    <path d="M330 74V30M316 38h28M320 48h20" fill="none" {...thin} stroke="#5c5aa8" />
    <g fill={INK}>
      <path d="M640 74c-6-18 2-34 16-34 2-8 0-14 0-14l8 6h8l8-6s0 10-2 16c4 12 0 24-4 32z" />
      <path d="M642 72c-18 2-22-12-14-22" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
    </g>
    <path d="M662 38h4M672 38h4" stroke="#ffd166" strokeWidth="4" strokeLinecap="round" />
  </>
);

const roof = ground("#4b4a94", "#2b2a66");

const landmarks: Scene["landmarks"] = [
  {
    // the lookout tower with its searchlight
    art: (
      <>
        {roof}
        <path d="M66 146l14-74h40l14 74M74 112h52M78 92l46 50M122 92l-46 50" fill="none" {...outline} stroke="#7f8ad8" strokeWidth="6" />
        <path d="M60 72h80v-14H60z" fill="#6a68bd" {...outline} />
        <path d="M80 58h40l-4-20H84z" fill="#3b3a80" {...outline} />
      </>
    ),
    movers: (
      <Mover x={64} y={-34} w={72} h={90} move="sweep" secs={9} pivot="50% 84%">
        <path d="M30 50L4-20h64L42 50z" fill="#ffe9b0" opacity="0.35" />
        <path d="M22 78V54h28v24z" fill="#8f99e6" {...outline} />
        <ellipse cx="36" cy="54" rx="16" ry="6" fill="#ffe9b0" {...thin} />
      </Mover>
    ),
  },
  {
    // a rooftop dish
    art: (
      <>
        {roof}
        <path d="M84 146l16-50 16 50zM100 100V80" fill="#6a68bd" {...outline} />
        <path d="M44 44C40 96 88 124 132 100z" fill="#b9c2ff" {...outline} />
        <path d="M86 74l34-34" fill="none" {...outline} />
        <circle cx="122" cy="38" r="8" fill="#ff6e8a" {...outline} />
      </>
    ),
    movers: <Mover x={132} y={2} w={44} h={44} move="blink" secs={3.4}><path d="M4 26C6 14 12 8 22 6M16 38c2-12 8-16 16-18" transform="rotate(60 22 22)" fill="none" stroke="#ffd98a" strokeWidth="5" strokeLinecap="round" /></Mover>,
  },
  {
    // the safe house
    art: (
      <>
        {roof}
        <path d="M50 146V70h100v76z" fill="#6a5fc0" {...outline} />
        <path d="M38 72l62-46 62 46z" fill="#ff8a6e" {...outline} />
        <path d="M88 146v-40a12 12 0 0 1 24 0v40z" fill="#2b2a66" {...outline} />
        <path d="M62 84h16v18H62zM122 84h16v18h-16z" fill={LIT} {...thin} />
        <path d="M84 54q16-14 32 0-16 14-32 0z" fill="#fff4d8" {...thin} /><circle cx="100" cy="54" r="4" fill={INK} />
      </>
    ),
    movers: <Mover x={122} y={84} w={16} h={18} move="blink" secs={8}><path d="M1 1h14v16H1z" fill="#2b2a66" {...thin} /></Mover>,
  },
  {
    // hat, coat and lamp: someone is waiting
    art: (
      <>
        {roof}
        {lamp(144, 146, 112)}
        <path d="M44 146c-4-44 6-66 28-68 22 2 32 24 28 68z" fill="#8a6a4a" {...outline} />
        <path d="M58 80l14 18 14-18M72 98v46" fill="none" {...thin} />
        <circle cx="72" cy="62" r="17" fill="#f2c79a" {...outline} />
        <path d="M54 60h36v8H54z" fill={INK} />
        <path d="M42 52h60M52 50c0-20 6-26 20-24 14-2 20 4 20 24z" fill="#5c4632" {...outline} />
      </>
    ),
  },
];

export const spyScene: Scene = {
  sky: "linear-gradient(#0d1038 0%, #1a1a55 45%, #34296e 78%, #4a3580 100%)",
  late: "linear-gradient(#0a0c2c 0%, #1b1b52 40%, #46306f 74%, #7a4a7c 100%)",
  aloft: (
    <>
      {stars()}
      {still("68%", "13%", 110, 110, <><circle cx="55" cy="55" r="54" fill="#fff2c8" opacity="0.12" /><circle cx="55" cy="55" r="36" fill="#f6e6b8" opacity="0.85" /><circle cx="44" cy="48" r="7" fill="#d9c691" /><circle cx="64" cy="66" r="5" fill="#d9c691" /></>)}
      <Drifter top="22%" w={190} h={92} secs={70} skip={30} rest={8}>{blimp}</Drifter>
    </>
  ),
  layers: [
    {
      id: "far", speed: 0.03, tile: 1000, height: 400, art: far,
      movers: (
        <>
          <Mover x={300} y={-90} w={110} h={400} move="sweep" secs={16} pivot="50% 100%">{beamPaint}{beam}</Mover>
          <Mover x={800} y={-90} w={110} h={400} move="sweep" secs={20} skip={8} pivot="50% 100%">{beam}</Mover>
        </>
      ),
    },
    {
      id: "mid", speed: 0.08, tile: 1100, height: 320, art: mid,
      movers: (
        <>
          <Mover x={338} y={114} w={12} h={16} move="blink" secs={6}><path d="M0 0h12v16H0z" fill={LIT} /></Mover>
          <Mover x={466} y={196} w={12} h={16} move="blink" secs={9} skip={3}><path d="M0 0h12v16H0z" fill={LIT} /></Mover>
          <Mover x={712} y={164} w={12} h={16} move="blink" secs={7} skip={5}><path d="M0 0h12v16H0z" fill={LIT} /></Mover>
          <Mover x={926} y={134} w={12} h={16} move="blink" secs={11} skip={2}><path d="M0 0h12v16H0z" fill={LIT} /></Mover>
        </>
      ),
    },
    { id: "near", speed: 0.17, tile: 1200, height: 230, art: near },
  ],
  landmarks,
  ornaments: [
    <g key="lens" {...outline}><path d="M29 29l13 13" strokeWidth="11" /><path d="M29 29l12 12" stroke="#ffb454" strokeWidth="5" /><circle cx="19" cy="19" r="14" fill="#cfe6ff" /><path d="M12 17c1-4 4-6 8-6" fill="none" stroke="#fff" strokeWidth="4" /></g>,
    <g key="hat" {...thin}><path d="M12 28C12 12 16 8 24 11c8-3 12 1 12 17z" fill="#6b5a9e" /><path d="M12 24h24v6H12z" fill="#ffd166" /><path d="M3 30c12 6 30 6 42 0-2 8-10 11-21 11S5 38 3 30z" fill="#6b5a9e" /></g>,
    <g key="key" {...thin}><path d="M22 20h22v8h-5v7h-7v-7H22z" fill="#ffd166" /><circle cx="15" cy="24" r="11" fill="#ffd166" /><circle cx="15" cy="24" r="4" fill={INK} /></g>,
  ],
};
