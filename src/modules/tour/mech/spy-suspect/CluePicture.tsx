// The small picture on a clue note: the thing itself, crossed out, one of two,
// two of three, beside / above / below a card, or a place on the board.
import type { ReactNode } from "react";
import type { Clue } from "../../../../engine/mech/spy-suspect/clues";
import type { Coat, Extra, Hair, Hat, Trait } from "../../../../engine/mech/spy-suspect/looks";
import { SPYSUSPECT } from "../../../../strings/mech/spy-suspect";
import { CoatArt, ExtraArt, HairOnly, HatArt } from "./FriendArt";

const INK = "#16123a";

/** Crops the parts out of the 100×100 friend drawing. */
const VIEW: Record<Extra | "hat", string> = {
  hat: "14 -5 86 48", glasses: "18 26 64 42", moustache: "20 40 60 36", scarf: "18 60 62 46", bag: "20 68 82 38",
};

function Thing({ trait }: { trait: Trait }) {
  const [family, value] = trait.split(":");
  if (family === "hair") return <svg viewBox="0 0 100 82"><HairOnly hair={value as Hair} /></svg>;
  if (family === "coat") return <svg viewBox="0 14 100 84"><CoatArt coat={value as Coat} /></svg>;
  if (trait === "hat") {
    // any hat: two different ones, so it never looks like "this hat"
    return (
      <svg viewBox="0 -8 126 62">
        <g transform="translate(46 6)"><HatArt hat="beanie" /></g>
        <g transform="translate(-16 12)"><HatArt hat="top" /></g>
      </svg>
    );
  }
  if (family === "hat") return <svg viewBox={VIEW.hat}><HatArt hat={value as Hat} /></svg>;
  return <svg viewBox={VIEW[trait as Extra]}><ExtraArt extra={trait as Extra} /></svg>;
}

function Crossed({ children }: { children: ReactNode }) {
  return (
    <span className="spy-suspect-crossed">
      {children}
      <svg viewBox="0 0 40 40" preserveAspectRatio="none" className="spy-suspect-cross">
        <path d="M5 35 L35 5" stroke="#fff" strokeWidth="10" strokeLinecap="round" />
        <path d="M5 35 L35 5" stroke="#e23c6b" strokeWidth="5.5" strokeLinecap="round" />
      </svg>
    </span>
  );
}

/** The one we look for: a small card with a question mark. */
function Mystery() {
  return (
    <span className="spy-suspect-mini is-spy">
      <svg viewBox="0 0 24 24"><path d="M8 9 C8 3.5 16.5 3.5 16.5 9 C16.5 12.5 12.2 12.2 12.2 16 M12.2 20.3 V20.4" fill="none" stroke={INK} strokeWidth="3.6" strokeLinecap="round" /></svg>
    </span>
  );
}

const Mini = ({ trait }: { trait: Trait }) => <span className="spy-suspect-mini"><Thing trait={trait} /></span>;

/** The board in small, with the places the clue means lit up. */
function Places({ lit, cols, rows }: { lit: (row: number, col: number) => boolean; cols: number; rows: number }) {
  return (
    <svg viewBox={`-1 -1 ${cols * 14 + 1} ${rows * 11 + 1}`}>
      {Array.from({ length: rows * cols }, (_, i) => {
        const row = Math.floor(i / cols);
        const col = i % cols;
        return <rect key={i} x={col * 14 + 0.5} y={row * 11 + 0.5} width="11" height="8" rx="2" stroke={INK} strokeWidth="1.7" fill={lit(row, col) ? "#ff9d2e" : "#fff"} />;
      })}
    </svg>
  );
}

const ROW = { top: 0, middle: 1, bottom: 2 };

function picture(clue: Clue, cols: number, rows: number): ReactNode {
  switch (clue.k) {
    case "has": return <Thing trait={clue.a} />;
    case "not": return <Crossed><Thing trait={clue.a} /></Crossed>;
    case "or": return <><Thing trait={clue.a} /><b>{SPYSUSPECT.or}</b><Thing trait={clue.b} /></>;
    case "two": return <>{clue.of.map((trait) => <Thing key={trait} trait={trait} />)}</>;
    case "same": {
      const [left, right]: Trait[] = clue.f === "coat" ? ["coat:blue", "coat:blue"] : ["hair:orange", "hair:orange"];
      return <><Thing trait={left} /><b>=</b><Thing trait={right} /></>;
    }
    case "next": return <><Mystery /><Mini trait={clue.a} /></>;
    case "above": return <span className="spy-suspect-stack"><Mystery /><Mini trait={clue.a} /></span>;
    case "below": return <span className="spy-suspect-stack"><Mini trait={clue.a} /><Mystery /></span>;
    case "row": return <Places cols={cols} rows={rows} lit={(row) => row === Math.min(ROW[clue.v], rows - 1)} />;
    case "corner": return <Places cols={cols} rows={rows} lit={(row, col) => ((row === 0 || row === rows - 1) && (col === 0 || col === cols - 1)) === clue.yes} />;
  }
}

export function CluePicture({ clue, cols, rows }: { clue: Clue; cols: number; rows: number }) {
  return <span className={`spy-suspect-pic is-${clue.k}`} aria-hidden="true">{picture(clue, cols, rows)}</span>;
}
