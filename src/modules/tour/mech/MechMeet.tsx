// The opening of a mechanic lesson: Pogo names the idea, the mechanic's own
// demo plays it (and lets the child try), two or three rule lines, start.
import { useState, type CSSProperties } from "react";
import type { MechSlot } from "../../../engine/mech/types";
import { TOUR } from "../../../strings/tour";
import { PogoSay } from "../../../ui/tour/Pogo";
import { useCompact } from "../lesson/useCompact";
import { MECH_UI } from "./registry";
import "../../../ui/tour/tour-base.css";
import "./mech.css";

export interface MechMeetProps {
  demo: MechSlot;
  title: string;
  lines: string[];
  onStart: () => void;
}

export function MechMeet({ demo, title, lines, onStart }: MechMeetProps) {
  const { Demo } = MECH_UI[demo.id];
  const compact = useCompact();
  const [cheers, setCheers] = useState(0);
  return (
    <div className="tl-meet mech-meet" data-testid="mech-meet" data-demo={demo.id}>
      <PogoSay mood={cheers > 0 ? "happy" : "wave"} replayKey={cheers} size={compact ? 84 : 116} text={title} />
      <div className="mech-stage"><Demo level={demo.level} onPlay={() => setCheers((n) => n + 1)} /></div>
      <ul className="mech-lines">
        {lines.map((line, i) => <li key={line} style={{ "--i": i } as CSSProperties}>{line}</li>)}
      </ul>
      <button type="button" className="tbtn tbtn-go tbtn-wide" onClick={onStart} data-testid="mech-meet-start">{TOUR.lesson.letsGo}</button>
    </div>
  );
}
