// Chess Camp: castle hills with flags.
import { hills, INK, outline, thin } from "../draw";
import { Drifter, Mover } from "../Mover";
import { cloud, ground, pennant, stars, still, tree } from "../pieces";
import type { Scene } from "../types";

/** A round tower with battlements, standing on (x, y). */
const tower = (x: number, y: number, w: number, h: number, wall: string, shade: string, pen: object = {}) => (
  <g transform={`translate(${x} ${y})`} {...pen}>
    <path d={`M0 0V${-h}h${w}V0z`} fill={wall} />
    <path d={`M${w * 0.68} 0V${-h}h${w * 0.32}V0z`} fill={shade} stroke="none" />
    <path d={`M${-w * 0.14} ${-h}v${-w * 0.42}h${w * 0.26}v${w * 0.16}h${w * 0.25}v${-w * 0.16}h${w * 0.26}v${w * 0.16}h${w * 0.25}v${-w * 0.16}h${w * 0.26}v${w * 0.42}z`} fill={wall} />
    <path d={`M${w * 0.4} ${-h * 0.62}a${w * 0.1} ${w * 0.1} 0 0 1 ${w * 0.2} 0v${w * 0.32}h${-w * 0.2}z`} fill={INK} stroke="none" opacity="0.65" />
  </g>
);

const far = (
  <>
    <path d={hills(1000, 400, [250, 180, 230, 150, 240, 200, 160, 230])} fill="#3b3a7a" />
    {tower(330, 200, 34, 90, "#4b4a90", "#403f80")}
    {tower(372, 190, 46, 130, "#4b4a90", "#403f80")}
    {tower(426, 204, 34, 80, "#4b4a90", "#403f80")}
    <path d="M369 60l26-40 26 40z" fill="#5a4f96" />
    <path d={hills(1000, 400, [310, 270, 300, 330, 290, 320, 270, 300])} fill="#34406f" />
  </>
);

const mid = (
  <>
    <path d={hills(1100, 330, [190, 130, 170, 210, 150, 120, 180, 210])} fill="#33586c" />
    <g>
      <path d="M560 170V84h230v86z" fill="#7a78b4" />
      <path d="M560 84v-14h22v14h22v-14h22v14h22v-14h22v14h22v-14h22v14h22v-14h22v14h22v-14h10v14z" fill="#7a78b4" />
      {tower(536, 172, 52, 128, "#8a88c4", "#6d6ba8")}
      {tower(760, 178, 52, 128, "#8a88c4", "#6d6ba8")}
      {tower(644, 172, 62, 164, "#9492ce", "#7472b0")}
      <path d="M654 172v-34a21 21 0 0 1 42 0v34z" fill="#2c2b5e" />
    </g>
    <path d={hills(1100, 330, [240, 210, 236, 216, 180, 196, 230, 250])} fill="#2c4d5e" />
    {tree(120, 226, 74, "#3d7a6c", "#57998a", false)}
    {tree(180, 236, 58, "#35705f", "#57998a", false)}
    {tree(960, 226, 70, "#3d7a6c", "#57998a", false)}
  </>
);

const near = (
  <>
    <path d={hills(1200, 220, [54, 34, 60, 44, 28, 56])} fill="#3f8067" stroke={INK} strokeWidth="4" />
    <path d={hills(1200, 220, [92, 72, 98, 82, 66, 94])} fill="#34705c" />
    <g fill="#4b9176" opacity="0.7">
      <path d="M100 120h60l-14 24H86zM220 120h60l-14 24h-60zM153 144h60l-14 24h-60zM620 130h60l-14 24h-60zM740 130h60l-14 24h-60zM673 154h60l-14 24h-60z" />
    </g>
    <path d="M400 62V34h12v28zM440 56V28h12v28zM480 50V24h12v26zM394 44h104M394 54h104" fill="#c99a62" {...thin} />
    {tree(1000, 48, 60, "#4fa07c", "#8ed0a8")}
  </>
);

const lawn = ground("#5fb088", "#34705c");
const stone = "#b9b7e6";
const stoneDark = "#9391cb";

const landmarks: Scene["landmarks"] = [
  {
    art: <>{lawn}{tower(64, 146, 72, 84, stone, stoneDark, outline)}<path d="M100 32V4" {...outline} /></>,
    movers: <Mover x={101} y={2} w={44} h={30} move="flag">{pennant("#ff6e8a")}</Mover>,
  },
  {
    // a knight on the green
    art: (
      <>
        {lawn}
        <path d="M58 146v-14h84v14z" fill="#ffd166" {...outline} />
        <path d="M70 132c0-30 18-36 16-54-14 8-26 14-34 6-6-8 4-20 18-30 4-12 14-22 34-24l4-12 10 14c22 14 30 60 18 100z" fill="#f6f1e2" {...outline} />
        <path d="M120 34c14 24 16 64 10 96" fill="none" stroke="#c9962b" strokeWidth="7" strokeLinecap="round" />
        <circle cx="88" cy="54" r="5" fill={INK} />
      </>
    ),
  },
  {
    // camp tent in the course's gold
    art: (
      <>
        {lawn}
        <path d="M30 146l70-98 70 98z" fill="#ffd166" {...outline} />
        <path d="M65 97l35-49 35 49-18 49-17-60-17 60z" fill="#fff1c9" {...outline} />
        <path d="M84 146l16-52 16 52z" fill="#4a3a6e" {...outline} />
        <path d="M100 48V20" {...outline} />
      </>
    ),
    movers: <Mover x={101} y={16} w={44} h={30} move="flag" skip={1}>{pennant("#6ea8ff")}</Mover>,
  },
  {
    // the king's crown on a pillar
    art: (
      <>
        {lawn}
        <path d="M66 146V92h68v54z" fill={stone} {...outline} />
        <path d="M56 92h88V78H56z" fill={stoneDark} {...outline} />
        <path d="M66 76l-8-42 22 16 20-28 20 28 22-16-8 42z" fill="#ffd166" {...outline} />
        <circle cx="100" cy="60" r="6" fill="#ff6e8a" {...thin} />
      </>
    ),
  },
];

export const chessScene: Scene = {
  sky: "linear-gradient(#1a1f58 0%, #34377e 42%, #5a4a8c 72%, #8a628e 100%)",
  late: "linear-gradient(#0e1238 0%, #1f2560 44%, #3c3a7c 100%)",
  aloft: (
    <>
      {stars("#dfe4ff")}
      {still("10%", "16%", 96, 96, <path d="M58 8a42 42 0 1 0 30 58A36 36 0 0 1 58 8z" fill="#ffe9b0" opacity="0.8" />)}
      <Drifter top="20%" w={150} h={66} secs={95} skip={50} rest={56}>{cloud("#7f7cb8", "#6a67a6")}</Drifter>
      <Drifter top="34%" w={100} h={44} secs={120} skip={30} rest={14}><g transform="scale(.64)">{cloud("#7571ae", "#625f9c")}</g></Drifter>
    </>
  ),
  layers: [
    { id: "far", speed: 0.03, tile: 1000, height: 400, art: far, movers: <Mover x={394} y={2} w={36} h={24} move="flag" secs={3.4}><g transform="scale(.8)">{pennant("#b06a94")}</g></Mover> },
    {
      id: "mid", speed: 0.08, tile: 1100, height: 330, art: mid,
      movers: (
        <>
          <Mover x={562} y={-8} w={44} h={30} move="flag"><path d="M0 0v30" {...thin} />{pennant("#ffd166")}</Mover>
          <Mover x={675} y={-48} w={44} h={30} move="flag" skip={1}><path d="M0 0v30" {...thin} />{pennant("#ff8aa0")}</Mover>
          <Mover x={786} y={-2} w={44} h={30} move="flag" skip={2}><path d="M0 0v30" {...thin} />{pennant("#ffd166")}</Mover>
        </>
      ),
    },
    { id: "near", speed: 0.17, tile: 1200, height: 220, art: near },
  ],
  landmarks,
  ornaments: [
    <path key="crown" d="M7 38L4 13l11 9 9-16 9 16 11-9-3 25z" fill="#ffd166" {...thin} />,
    <path key="rook" d="M8 44v-7h5l3-19H9V5h7v5h5V5h6v5h5V5h7v13h-7l3 19h5v7z" fill="#e4e2ff" {...thin} />,
    <g key="flag"><path d="M8 4v41" {...outline} /><g transform="translate(8 3)">{pennant("#ff8aa0")}</g></g>,
  ],
};
