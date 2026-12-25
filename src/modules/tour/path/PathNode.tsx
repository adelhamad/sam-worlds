import { useState, type CSSProperties } from "react";
import { useGame } from "../../../state/store";
import { TOUR } from "../../../strings/tour";
import { Icon } from "../../../ui/icons/Icon";
import { hasShow } from "../show/showList";
import { hueStyle } from "./hue";
import type { LessonItem } from "./layout";

/** Mix-Up (geography lesson 4): two crossing arrows. */
function MixIcon() {
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h6c9 0 9 16 18 16h5" />
      <path d="M5 28h6c3 0 5-2 6.5-4.5M22.5 16.5C24 14 26 12 29 12h5" />
      <path d="M30 7l5 5-5 5M30 23l5 5-5 5" />
    </svg>
  );
}

/** Champion (the last lesson of a unit): a crown. */
function CrownIcon() {
  return (
    <svg viewBox="0 0 40 40" width="42" height="42" aria-hidden="true" fill="currentColor">
      <path d="M5 13.5l8 6.5 7-11 7 11 8-6.5-3 16.5H8z" />
      <rect x="8" y="32" width="24" height="4" rx="2" />
    </svg>
  );
}

function NodeIcon({ item }: { item: LessonItem }) {
  if (item.icon === "mix") return <MixIcon />;
  if (item.icon === "crown") return <CrownIcon />;
  return <span className="tp-node-num">{item.slot + 1}</span>;
}

function Stars({ count }: { count: number }) {
  return (
    <span className="tp-stars" aria-label={`${count} of 3 stars`}>
      {[1, 2, 3].map((star) => (
        <span key={star} className={star <= count ? "is-on" : ""}><Icon name="star" size="1em" mono={star > count} /></span>
      ))}
    </span>
  );
}

/** The lock springing off and a ring of sparks, once. */
function UnlockBurst() {
  return (
    <span className="tp-burst" aria-hidden="true">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <i key={i} style={{ "--turn": `${i * 45}deg` } as CSSProperties} />)}
      <span className="tp-burst-lock"><Icon name="lock" size="1.3em" /></span>
    </span>
  );
}

interface LessonNodeProps {
  item: LessonItem;
  amp: number;
  /** Scroll target on arrival. */
  focus: boolean;
  /** It has just been unlocked: the lock springs off and the node pops. */
  fresh: boolean;
  onOpen: (item: LessonItem) => void;
  onLocked: () => void;
}

/** One lesson on the trail: done (stars, replayable), current (pulsing) or locked. */
export function LessonNode({ item, amp, focus, fresh, onOpen, onLocked }: LessonNodeProps) {
  const [nudge, setNudge] = useState(0);
  const { state, stage } = item;
  const locked = state === "locked";
  const unwatched = useGame((s) => s.shows[stage.id] !== "seen") && !locked && hasShow(stage);
  const style = hueStyle(item.unit.hue, { left: `calc(50% + ${(item.x * amp).toFixed(1)}px)`, top: item.y });

  return (
    <div
      className={`tp-anchor tp-lesson is-${state} ${fresh ? "is-fresh" : ""} ${item.stars === 3 ? "is-gold" : ""}`}
      style={style}
      data-focus={focus || undefined}
      data-live=""
    >
      {state === "current" && (
        <>
          <span className="tp-ring" aria-hidden="true" />
          <span className="tp-ring is-second" aria-hidden="true" />
          <span className="tp-tag" aria-hidden="true">{TOUR.path.startTag}</span>
        </>
      )}
      <button
        key={nudge}
        type="button"
        className={`tp-node ${nudge > 0 ? "is-nudged" : ""}`}
        aria-label={stage.name}
        aria-disabled={locked || undefined}
        onClick={() => {
          if (locked) {
            setNudge((value) => value + 1);
            onLocked();
          } else {
            onOpen(item);
          }
        }}
      >
        {state === "done" && <span className="tp-shine" style={{ "--late": `${(item.slot % 5) * 0.5}s` } as CSSProperties} aria-hidden="true" />}
        <NodeIcon item={item} />
        {unwatched && <span className="tp-film" aria-hidden="true" data-testid="film-badge"><Icon name="film" size={24} /></span>}
        {locked && <span className="tp-lock" aria-hidden="true"><Icon name="lock" size="1.3em" /></span>}
      </button>
      {fresh && <UnlockBurst />}
      {state === "done" && <Stars count={item.stars} />}
    </div>
  );
}
