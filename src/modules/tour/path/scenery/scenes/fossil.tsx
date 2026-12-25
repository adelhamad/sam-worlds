// Fossil Hunters: a dig in the desert at sundown.
import { crest, hills, INK, outline, skyline, thin } from "../draw";
import { Drifter, Mover } from "../Mover";
import { ammonite, bone, ground, pennant, still } from "../pieces";
import type { Scene } from "../types";

const pterosaur = (
  <path d="M60 30C48 14 28 8 2 14c14 2 20 8 24 16 10-4 18 0 22 8l10 4-4 14 10-12 6 0c6-10 14-14 26-10 4-8 12-14 26-16C96 8 78 12 70 28l14-20-20 14z" fill="#7d5a92" />
);

const far = (
  <>
    <path d={skyline(420, [[90, 330], [120, 236], [26, 262], [150, 330], [380, 380], [70, 300], [104, 250], [60, 330]])} fill="#5b2f5e" />
    <path d="M400 420C500 350 545 240 580 130L600 142 622 134 646 144 668 130C700 240 750 350 850 420Z" fill="#4c2857" />
    <path d="M580 130L600 142 622 134 646 144 668 130C664 118 584 118 580 130Z" fill="#ff9a5a" />
    <path d="M612 138c-4 30 12 40 4 74s10 44 2 70M634 142c6 24-4 32 6 62" fill="none" stroke="#ff8a55" strokeWidth="7" strokeLinecap="round" opacity="0.75" />
    <path d={hills(1000, 420, [352, 330, 350, 372, 356, 334, 346, 366])} fill="#6d3a5c" />
  </>
);

const smoke = <circle cx="30" cy="30" r="26" fill="#a5728a" opacity="0.6" />;

const tent = (x: number, y: number, size: number, cloth: string, side: string) => (
  <g transform={`translate(${x} ${y}) scale(${size / 100})`}>
    <path d="M-70 0L-14-74 20-74 84 0Z" fill={side} {...outline} />
    <path d="M-70 0L-14-74 34 0Z" fill={cloth} {...outline} />
    <path d="M-30 0L-14-52 2 0Z" fill="#3b2148" {...thin} />
    <path d="M-14-74V-92" fill="none" {...outline} />
  </g>
);

const mid = (
  <>
    <path d={hills(1100, 330, [176, 120, 96, 150, 196, 170, 128, 150])} fill="#8b4c55" />
    <path d={crest(1100, [178, 122, 98, 152, 198, 172, 130, 152])} fill="none" stroke="#b06a62" strokeWidth="6" />
    {tent(300, 118, 78, "#d08a5a", "#a9614c")}
    {tent(410, 146, 58, "#7fa08e", "#5b7a74")}
    <g fill="none" stroke="#e3c6a5" strokeWidth="11" strokeLinecap="round" opacity="0.8">
      <path d="M720 190c-6-60 14-96 46-104M760 196c-6-64 16-104 50-112M802 196c-4-60 18-94 48-100M842 186c-2-46 14-72 40-78" />
      <path d="M700 194c60-14 120-14 190-6" strokeWidth="14" />
    </g>
    <path d={hills(1100, 330, [240, 214, 196, 222, 250, 224, 206, 226])} fill="#7a4152" />
  </>
);

const bandA = [44, 30, 52, 40, 26, 48];
const near = (
  <>
    <path d={hills(1200, 230, bandA)} fill="#c98a5c" stroke={INK} strokeWidth="4" />
    <path d={hills(1200, 230, bandA.map((y) => y + 24))} fill="#a8654d" />
    <path d={hills(1200, 230, bandA.map((y) => y + 72))} fill="#8a4c4a" />
    <path d={hills(1200, 230, bandA.map((y) => y + 122))} fill="#6b3a49" />
    <g fill="#e0b080" opacity="0.6">
      <path d="M90 92h34v6H90zM250 78h22v6h-22zM520 104h40v6h-40zM700 80h26v6h-26zM950 90h36v6h-36z" />
    </g>
    {ammonite(180, 118, 44, "#dba878", "#5a2f45")}
    {bone(380, 126, 70, -14, "#ecd3ab", "#5a2f45")}
    <g transform="translate(620 128)" fill="none" stroke="#ecd3ab" strokeWidth="6" strokeLinecap="round">
      <path d="M-50 0H44M-30-14l6 14-6 14M-12-18l6 18-6 18M8-16l5 16-5 16M26-10l4 10-4 10M-50 0l-16-13v26z" />
      <path d="M44-14c22 0 26 14 26 14s-4 14-26 14z" fill="#ecd3ab" />
    </g>
    {ammonite(860, 112, 32, "#cf9a72", "#5a2f45")}
    <g transform="translate(1040 122)" fill="#dba878" stroke="#5a2f45" strokeWidth="4" strokeLinejoin="round">
      <path d="M0-26c22 0 26 20 20 40L0 28-20 14C-26-6-22-26 0-26z" />
      <path d="M-8-24v48M8-24v48M-21-6h42M-20 6h40" fill="none" strokeWidth="3" />
    </g>
  </>
);

const sand = ground("#c98a5c", "#8a4c4a");
const skull = (
  <g {...outline}>
    <path d="M46 112C40 70 62 42 104 40c40-2 62 22 60 48l-8 20-26 2-8 14H72z" fill="#f3e4c4" />
    <circle cx="92" cy="78" r="13" fill={INK} />
    <ellipse cx="146" cy="74" rx="6" ry="8" fill={INK} />
    <path d="M60 124c30 10 62 8 92-8l6 14c-30 20-68 24-98 12z" fill="#e2cba2" />
    <path d="M84 122l5 12 7-11 6 11 7-12 6 10 7-13" fill="#fff" strokeWidth="3" />
  </g>
);

const landmarks: Scene["landmarks"] = [
  {
    art: <>{sand}{tent(96, 148, 128, "#f0b070", "#c97a50")}</>,
    movers: <Mover x={80} y={4} w={44} h={30} move="flag">{pennant("#5fd68b")}</Mover>,
  },
  { art: <>{sand}{skull}</> },
  {
    art: (
      <>
        {sand}
        <path d="M34 146L46 74 84 42l48 6 34 40 4 58z" fill="#a8654d" {...outline} />
        <path d="M46 74l38-32 48 6-22 22z" fill="#c98a5c" {...thin} />
        {ammonite(104, 104, 62, "#f0cf9c")}
      </>
    ),
  },
  {
    art: (
      <>
        {sand}
        <path d="M44 96h112v50H44z" fill="#b87a48" {...outline} />
        <path d="M44 112h112M62 96v50M138 96v50" fill="none" {...thin} />
        <path d="M76 96L64 40l12-4 14 60" fill="#8a5a3a" {...outline} />
        <path d="M54 44c-2-14 6-24 22-26l4 20z" fill="#e8c79a" {...outline} />
        <path d="M118 96l14-50 10 3-12 47" fill="#d98a45" {...outline} />
        <path d="M112 40c10-10 30-6 42 6-12 4-30 2-42-6z" fill="#9fb3c8" {...outline} />
        {bone(92, 90, 44, -20)}
      </>
    ),
  },
  {
    art: (
      <>
        {sand}
        <g fill="none" stroke={INK} strokeWidth="17" strokeLinecap="round">
          <path d="M40 146C30 90 50 50 84 42M76 148C68 96 86 58 118 50M114 148c-6-44 8-74 38-80" />
        </g>
        <g fill="none" stroke="#f3e4c4" strokeWidth="9" strokeLinecap="round">
          <path d="M40 146C30 90 50 50 84 42M76 148C68 96 86 58 118 50M114 148c-6-44 8-74 38-80" />
        </g>
      </>
    ),
  },
];

export const fossilScene: Scene = {
  sky: "linear-gradient(#21174a 0%, #4a2556 38%, #87424f 66%, #a35a4c 100%)",
  late: "linear-gradient(#0f1238 0%, #2b1c50 42%, #5b2f58 74%, #7a4152 100%)",
  aloft: (
    <>
      {still("12%", "24%", 170, 170, <><circle cx="85" cy="85" r="84" fill="#ffb06a" opacity="0.16" /><circle cx="85" cy="85" r="56" fill="#ffb877" opacity="0.6" /></>)}
      <Drifter top="17%" w={124} h={64} secs={52} skip={24} rest={62}>{pterosaur}</Drifter>
      <Drifter top="31%" w={62} h={32} secs={74} skip={52} rest={18} back><g transform="translate(62) scale(-.5 .5)">{pterosaur}</g></Drifter>
    </>
  ),
  layers: [
    {
      id: "far", speed: 0.03, tile: 1000, height: 420, art: far,
      movers: <><Mover x={594} y={60} w={60} h={60} move="puff">{smoke}</Mover><Mover x={606} y={56} w={60} h={60} move="puff" skip={4.5}>{smoke}</Mover></>,
    },
    {
      id: "mid", speed: 0.08, tile: 1100, height: 330, art: mid,
      movers: <Mover x={289} y={44} w={36} h={24} move="flag"><g transform="scale(.8)">{pennant("#ffd166")}</g></Mover>,
    },
    { id: "near", speed: 0.17, tile: 1200, height: 230, art: near },
  ],
  landmarks,
  ornaments: [
    ammonite(24, 24, 40, "#ffdca6"),
    bone(24, 24, 46, -32, "#fff3d9"),
    <path key="tooth" d="M10 8c10-6 20-6 28 0-2 16-8 28-16 36C16 34 10 22 10 8zM14 16c8 4 14 4 22 0" fill="#fff3d9" {...thin} />,
  ],
};
