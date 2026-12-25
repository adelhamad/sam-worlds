// Print Lab: a maker's workshop at night — shelves of half-printed chess pieces,
// reels of filament, and printers busy by lamplight.
import { Fragment } from "react";
import { reel, stack, type Filament, type PrintPiece } from "../../../../../ui/tour/printStack";
import { INK, outline, thin } from "../draw";
import { Drifter } from "../Mover";
import { stars, still } from "../pieces";
import type { Scene } from "../types";
import { printerFrame, printing, printLandmarks, printOrnaments, turningReel } from "./printMarks";

const shelf = (x: number, y: number, w: number, fill: string) => (
  <path d={`M${x} ${y}h${w}v10h${-w}zM${x + 16} ${y + 10}v18l20-18zM${x + w - 16} ${y + 10}v18l-20-18z`} fill={fill} />
);

/** Far-away pieces on a shelf: [piece, x, layers printed so far]. */
const row = (y: number, items: [PrintPiece, number, number?][]) => items.map(([piece, x, upTo]) => (
  <g key={`${x}-${y}`}>{stack({ piece, x, y, color: "dim", h: 3.6, upTo, line: 0 })}</g>
));

const far = (
  <>
    <path d="M0 96h1000v304H0z" fill="#252457" />
    <path d="M0 96h1000v7H0z" fill="#34336e" />
    {shelf(60, 190, 250, "#3c3970")}{row(190, [["P", 90], ["R", 136, 9], ["B", 184], ["N", 232, 7], ["Q", 280]])}
    {shelf(420, 160, 190, "#3c3970")}{row(160, [["K", 452, 10], ["P", 500], ["P", 540, 6], ["R", 582]])}
    {shelf(690, 204, 240, "#3c3970")}{row(204, [["B", 718, 9], ["Q", 768, 11], ["N", 818], ["K", 868], ["P", 910, 5]])}
    {reel(372, 176, 22, "dim", 0)}{reel(652, 214, 26, "dim", 0)}{reel(962, 156, 20, "dim", 0)}
  </>
);

/** Tools hanging on the pegboard. */
const tools = (
  <g fill="none" stroke="#8a86c9" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M488 112v52M478 104l10 12 10-12" />
    <path d="M530 108v62M522 108h16" />
    <path d="M566 106l26 26M592 106l-26 26M566 132l-6 26M592 132l6 26" />
    <path d="M626 108h30v16h-30zM641 124v44" />
  </g>
);

const dots: string[] = [];
for (let x = 472; x < 680; x += 26) for (let y = 98; y < 190; y += 26) dots.push(`M${x} ${y}h4v4h-4z`);

const mid = (
  <>
    <path d="M0 236h1100v94H0z" fill="#3a2f5e" />
    <path d="M0 236h1100v10H0z" fill="#56447a" />
    <rect x="456" y="82" width="240" height="124" rx="10" fill="#4a4486" />
    <path d={dots.join("")} fill="#2b2958" />
    {tools}
    {/* a rod of spare reels */}
    <path d="M70 130h300M84 130v-22M356 130v-22" stroke="#8a86c9" strokeWidth="8" strokeLinecap="round" fill="none" />
    {/* desk lamp and its pool of light */}
    <path d="M902 92l-78 146h172z" fill="#ffd98a" opacity="0.14" />
    <path d="M960 236l12-78-58-66" fill="none" {...outline} strokeWidth="8" />
    <path d="M884 98l24-34 30 22z" fill="#ff9f43" {...outline} />
    <rect x="936" y="226" width="52" height="12" rx="5" fill="#5b6787" {...thin} />
    {stack({ piece: "K", x: 880, y: 236, color: "violet", h: 3.4, upTo: 12 })}
    {stack({ piece: "P", x: 780, y: 236, color: "teal", h: 3 })}
    {printerFrame(1040, 260)}
  </>
);

const HUNG: [number, Filament][] = [[126, "orange"], [222, "teal"], [318, "coral"]];

const near = (
  <>
    <path d="M0 62h1200v158H0z" fill="#7a4c3c" />
    <path d="M0 62h1200v18H0z" fill="#b97a50" />
    <path d="M0 62h1200M0 80h1200" stroke={INK} strokeWidth="4" />
    <path d="M60 120h200M420 150h240M800 112h180M1020 170h140" stroke="#5f382f" strokeWidth="5" strokeLinecap="round" />
    {reel(96, 40, 30, "violet")}{reel(150, 48, 22, "orange")}
    <path d="M126 62c30 12 70-10 110 2" fill="none" stroke="#ff9f43" strokeWidth="5" strokeLinecap="round" />
    {/* a caliper lying on the bench */}
    <g {...thin} fill="#c9d5e6">
      <path d="M430 56h150v12H430z" />
      <path d="M430 56V30l12 8v18zM478 56V30l-12 8v18z" />
      <path d="M466 50h40v22h-40z" />
    </g>
    <path d="M472 62h26" stroke={INK} strokeWidth="3" />
    {stack({ piece: "R", x: 690, y: 66, color: "cream", h: 3.6 })}
    {stack({ piece: "N", x: 730, y: 68, color: "coral", h: 3.4 })}
    {stack({ piece: "Q", x: 1040, y: 66, color: "blue", h: 3.6, upTo: 10 })}
    {stack({ piece: "P", x: 1090, y: 68, color: "orange", h: 3.2 })}
  </>
);

/** A little loop of loose filament. */
const curl = (color: string) => <path d="M4 30C10 6 40 6 34 24S10 34 20 18 46 10 46 26" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" />;

export const printScene: Scene = {
  sky: "linear-gradient(#10163c 0%, #222560 46%, #463670 100%)",
  late: "linear-gradient(#0b1030 0%, #1a1c4e 48%, #38296a 100%)",
  aloft: (
    <>
      {stars("#ffe9d0")}
      {/* the workshop window, with the moon in it */}
      {still("66%", "14%", 120, 130, (
        <>
          <rect x="6" y="6" width="108" height="118" rx="54" fill="#1b2f6b" stroke="#6a5fa8" strokeWidth="10" />
          <path d="M72 34a26 26 0 1 0 22 40 22 22 0 0 1-22-40z" fill="#ffe3a0" />
          <path d="M60 10v110M10 72h100" stroke="#6a5fa8" strokeWidth="6" />
          <circle cx="34" cy="42" r="2.5" fill="#fff" /><circle cx="88" cy="100" r="2" fill="#fff" />
        </>
      ))}
      {/* a hanging lamp */}
      {still("10%", "-10px", 120, 170, (
        <>
          <path d="M60 0v80" stroke="#6a5fa8" strokeWidth="5" />
          <path d="M60 98L6 170h108z" fill="#ffd98a" opacity="0.13" />
          <path d="M26 106c2-40 66-40 68 0z" fill="#ff9f43" {...thin} />
          <ellipse cx="60" cy="107" rx="15" ry="7" fill="#fff0bf" />
        </>
      ))}
      <Drifter top="30%" w={50} h={40} secs={88} skip={30} rest={70}><g opacity="0.55">{curl("#35c9b4")}</g></Drifter>
      <Drifter top="55%" w={50} h={40} secs={104} skip={70} rest={20} back><g opacity="0.45">{curl("#ff9f43")}</g></Drifter>
    </>
  ),
  layers: [
    { id: "far", speed: 0.03, tile: 1000, height: 400, art: far },
    {
      id: "mid", speed: 0.08, tile: 1100, height: 330, art: mid,
      movers: <>{printing(1040, 260, "R", "orange")}{HUNG.map(([x, color]) => <Fragment key={x}>{turningReel(x, 132, 26, color)}</Fragment>)}</>,
    },
    { id: "near", speed: 0.17, tile: 1200, height: 220, art: near },
  ],
  landmarks: printLandmarks,
  ornaments: printOrnaments,
};
