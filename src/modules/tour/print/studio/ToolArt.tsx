// The studio's tool pictures: always the same little pawn, with the part the
// tool changes lit up.
import type { ReactNode } from "react";
import type { ToolPicture } from "./tools";

const INK = "#070d24";
const GREY = "#8ba0d6";
const LIT = "#ffd166";

const HEAD = "M16 4a5.500 5.500 0 0 1 3.300 9.900h-6.600A5.500 5.500 0 0 1 16 4Z";
const RINGS = "M11.500 14h9v2.600h-9Z";
const NECK = "M14 16.600h4c0 3.400.6 5 1.900 6.400h-7.800c1.300-1.400 1.900-3 1.900-6.400Z";
const FOOT = "M9.500 23h13l1.500 5h-16Z";

function Pawn({ lit }: { lit: ToolPicture }) {
  const fill = (id: ToolPicture) => (id === lit ? LIT : GREY);
  return (
    <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
      <path d={NECK} fill={fill("neck")} />
      <path d={FOOT} fill={fill("foot")} />
      <path d={RINGS} fill={fill("rings")} />
      <path d={HEAD} fill={fill("head")} />
    </g>
  );
}

const OTHER: Partial<Record<ToolPicture, ReactNode>> = {
  size: (
    <>
      <g transform="translate(-5 0)"><Pawn lit="size" /></g>
      <path d="M26 6v20M22.500 9 26 5l3.500 4M22.500 23l3.500 4 3.500-4" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M26 6v20M22.500 9 26 5l3.500 4M22.500 23l3.500 4 3.500-4" fill="none" stroke={LIT} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  notches: (
    <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
      <path d="M10 15h12l1.500 13h-15Z" fill={GREY} />
      <path d="M7 5h4.500v4h2.500V5h4v4h2.500V5H25v10.500H7Z" fill={LIT} />
    </g>
  ),
  color: (
    <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
      <path d="M16 3.500c5 6.500 9 10.600 9 15.500a9 9 0 0 1-18 0c0-4.900 4-9 9-15.500Z" fill={LIT} />
      <path d="M11.500 19.500a4.600 4.600 0 0 0 3.500 4" fill="none" stroke="#fff" strokeWidth="2.200" strokeLinecap="round" />
    </g>
  ),
  fit: (
    <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
      <path d="M7 4h18v11h-5V9h-8v6H7Z" fill={GREY} />
      <path d="M13.500 13h5v8H25v7H7v-7h6.500Z" fill={LIT} />
    </g>
  ),
  own: (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M8 28c0-5 5-5 5-10S8 14 8 9.500 11 4 14 4" fill="none" stroke={INK} strokeWidth="5.200" />
      <path d="M8 28c0-5 5-5 5-10S8 14 8 9.500 11 4 14 4" fill="none" stroke={GREY} strokeWidth="2.600" />
      <path d="M25.500 7.500 29 11 19.500 21l-5 1.500L16 17.500Z" fill={LIT} stroke={INK} strokeWidth="1.8" />
    </g>
  ),
};

export function ToolArt({ id }: { id: ToolPicture }) {
  return <svg className="pl-st-toolart" viewBox="0 0 32 32" aria-hidden="true">{OTHER[id] ?? <Pawn lit={id} />}</svg>;
}
