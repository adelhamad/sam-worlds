// The pinboard: clue notes on a string and the cards that fold down.
import type { CSSProperties } from "react";
import { speak } from "../../../../engine/feedback/speech";
import type { Clue } from "../../../../engine/mech/spy-suspect/clues";
import type { Suspect } from "../../../../engine/mech/spy-suspect/looks";
import { SPYSUSPECT } from "../../../../strings/mech/spy-suspect";
import { Icon } from "../../../../ui/icons/Icon";
import { CluePicture } from "./CluePicture";
import { Friend } from "./FriendArt";

export function Lens() {
  return (
    <span className="spy-suspect-lens" aria-hidden="true">
      <svg viewBox="0 0 60 60">
        <path d="M38 38 L53 53" stroke="#16123a" strokeWidth="12" strokeLinecap="round" />
        <path d="M39 39 L53 53" stroke="#ff9d2e" strokeWidth="6.5" strokeLinecap="round" />
        <circle cx="25" cy="25" r="19" fill="rgba(190,235,255,0.28)" stroke="#16123a" strokeWidth="8" />
        <circle cx="25" cy="25" r="19" fill="none" stroke="#ffd166" strokeWidth="3.6" />
        <path d="M14 22 Q16 14 24 12" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
      </svg>
    </span>
  );
}

interface CardProps {
  who: Suspect;
  nth: number;
  down: boolean;
  /** The only one still standing: the magnifier looks at it. */
  last: boolean;
  /** Found: the friend waves. */
  wave?: boolean;
  disabled?: boolean;
  /** Without it the card is only a picture. */
  onFlip?: () => void;
}

export function Card({ who, nth, down, last, wave = false, disabled = false, onFlip }: CardProps) {
  const cls = `spy-suspect-card tint-${nth % 4} ${down ? "is-down" : ""} ${last ? "is-last" : ""}`;
  const style = { "--i": nth } as CSSProperties;
  const body = (
    <>
      <span className="spy-suspect-turn">
        <span className="spy-suspect-face"><Friend who={who} wave={wave} /></span>
        {/* the back still shows who it was: neighbours count, and it can be turned again */}
        <span className="spy-suspect-back"><Friend who={who} /></span>
      </span>
      {last && <Lens />}
    </>
  );
  if (!onFlip) return <span className={cls} style={style}>{body}</span>;
  return (
    <button type="button" className={cls} style={style} disabled={disabled} aria-pressed={down}
      aria-label={SPYSUSPECT.card(nth + 1, who, down)} data-testid={`spy-suspect-card-${nth}`} onClick={onFlip}>
      {body}
    </button>
  );
}

interface NotesProps {
  clues: Clue[];
  cols: number;
  rows: number;
  /** The note being read. */
  active: number | null;
  onRead: (i: number) => void;
}

/** The clue notes; tapping one reads it aloud. */
export function Notes({ clues, cols, rows, active, onRead }: NotesProps) {
  return (
    <div className="spy-suspect-notes" role="group" aria-label={SPYSUSPECT.clues} style={{ "--n": clues.length } as CSSProperties}>
      <svg className="spy-suspect-string" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-2 2 Q8 14 16 5 Q33 22 50 5 Q67 22 84 5 Q92 14 102 2" fill="none" stroke="#e23c6b" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </svg>
      {clues.map((clue, i) => (
        <button key={i} type="button" className={`spy-suspect-note note-${i} ${active === i ? "is-active" : ""}`}
          aria-label={SPYSUSPECT.readClue(SPYSUSPECT.spoken(clue))} data-testid={`spy-suspect-clue-${i}`}
          onClick={() => { onRead(i); speak(SPYSUSPECT.spoken(clue)); }}>
          <CluePicture clue={clue} cols={cols} rows={rows} />
          <span className="spy-suspect-words">{SPYSUSPECT.clue(clue)}</span>
          <span className="spy-suspect-hear"><Icon name="sound" mono size={13} /></span>
        </button>
      ))}
    </div>
  );
}

/** One clue on a wide strip (teach card and demo). */
export function ClueStrip({ clue, cols, rows, found }: { clue: Clue; cols: number; rows: number; found: boolean }) {
  return (
    <div className={`spy-suspect-strip ${found ? "is-found" : ""}`}>
      {found ? <strong>{SPYSUSPECT.found}</strong> : <><CluePicture clue={clue} cols={cols} rows={rows} /><strong>{SPYSUSPECT.clue(clue)}</strong></>}
    </div>
  );
}
