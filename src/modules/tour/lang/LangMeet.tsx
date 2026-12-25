// The show of a language lesson. Every new phrase (or letter) sits under a lid
// in the kitchen, the café, the street…: he lifts it, hears it, says it his own
// way; at the end the cards mix and he finds the one that is meant. With
// speaking practice on (Parent Section → Voices) the microphone stands next to
// the phrase; it stays optional and is never judged.
import { useEffect, useState } from "react";
import { letterCard, phraseCard } from "../../../engine/lang/cards";
import type { LangCard, LangCode, LangParams } from "../../../engine/lang/types";
import { primeClips } from "../../../engine/feedback/clips";
import { primeSpeech } from "../../../engine/feedback/speech";
import { tourSfx } from "../../../engine/feedback/tourSfx";
import { LANG } from "../../../strings/lang";
import { SHOW } from "../../../strings/show";
import { Icon } from "../../../ui/icons/Icon";
import type { PogoMood } from "../../../ui/tour/Pogo";
import { useCompact } from "../lesson/useCompact";
import { useShowTold } from "../show/showContext";
import { ShowPlayer } from "../show/ShowPlayer";
import type { OpeningProps, ShowBeat, ShowStageProps } from "../show/types";
import { MeaningFace, Speaker, SpokenFace } from "./LangFaces";
import { LangGuess } from "./LangGuess";
import { placeOf, type Place } from "./meetPlace";
import { MeetScene } from "./MeetScene";
import { SpeakPanel } from "./SpeakTurn";
import { speakBusy } from "./speakPogo";
import { useSpeakReady, useSpeakTurn } from "./useSpeakTurn";
import { useVoice } from "./useVoice";
import "../../../ui/tour/tour-base.css";
import "./lang.css";
import "./langMeet.css";

const S = SHOW.lang;
const MOODS: PogoMood[] = ["wave", "happy", "sneak", "giggle", "happy", "wow"];

interface Item {
  card: LangCard;
  tip?: string;
}

/** What the lesson brings: its letters, then its new phrases. */
function itemsOf(params: LangParams): Item[] {
  return [
    ...params.letters.map((letter): Item => ({ card: letterCard(letter) })),
    ...params.teach.map((phrase): Item => ({ card: phraseCard(phrase), tip: phrase.tip })),
  ];
}

function beatsFor(items: Item[]): ShowBeat[] {
  const first = items[0]?.card.letter ? S.first.letter : S.first.word;
  return [
    ...items.map(({ card }, i): ShowBeat => ({ id: card.id, say: i === 0 ? first : S.more[(i - 1) % S.more.length], ask: S.ask, mood: MOODS[i % MOODS.length] })),
    { id: "game", say: S.game, ask: S.gameAsk, mood: "think" },
  ];
}

/** The silver lid that hides a phrase. It rattles until it is lifted. */
function Cloche({ open, onOpen }: { open: boolean; onOpen: () => void }) {
  return (
    <button type="button" className={`lv-lid ${open ? "is-open" : ""}`} onClick={onOpen} disabled={open} aria-label={S.lid} data-testid="lang-meet-lid">
      <svg viewBox="0 0 240 150" aria-hidden="true">
        <g stroke="#16123a" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
          <circle cx="120" cy="22" r="13" fill="#ffd166" />
          <path d="M18 128a102 94 0 0 1 204 0Z" fill="#b9c6ee" />
          <path d="M44 112a78 66 0 0 1 46-54" fill="none" stroke="#fff" strokeWidth="10" />
          <rect x="6" y="126" width="228" height="18" rx="9" fill="#ffd166" />
        </g>
      </svg>
    </button>
  );
}

interface DishProps extends Pick<ShowStageProps, "did" | "onDid"> {
  item: Item;
  lang: LangCode;
}

/** One phrase: under its lid, then on the table to hear and to say. */
function Dish({ item, lang, did, onDid }: DishProps) {
  const { card, tip } = item;
  const compact = useCompact();
  const told = useShowTold();
  const [open, setOpen] = useState(did);
  const { canSay, say } = useVoice(lang);
  const audible = canSay(card);
  const speakOn = useSpeakReady() && audible;
  const turn = useSpeakTurn(lang, speakOn ? card : null);
  const quiet = speakOn && speakBusy(turn.phase);
  const { busy } = turn;

  // Pogo finishes his line first, then the phrase is said.
  useEffect(() => {
    if (!open || !told || !audible) return undefined;
    const id = window.setTimeout(() => { if (!busy()) say(card); }, 350);
    return () => window.clearTimeout(id);
  }, [open, told, audible, card, say, busy]);

  const lift = () => {
    primeSpeech();
    primeClips();
    tourSfx.whoosh();
    tourSfx.star(1);
    setOpen(true);
  };
  return (
    <div className={`lv-dish ${open ? "is-open" : ""} ${speakOn ? "has-mic" : ""}`}>
      {open && (
        <div className="lx-meet-card lv-card">
          <SpokenFace card={card} lang={lang} />
          <div className="lx-meet-means">{card.letter ? <span className="lx-en">{LANG.meet.soundsLike(card.en)}</span> : <MeaningFace card={card} />}</div>
          {tip && <p className="lx-meet-tip">{tip}</p>}
          <div className={`lx-meet-hear ${quiet ? "is-quiet" : ""}`}>
            {audible && <Speaker label={LANG.ui.listenAgain} onClick={() => say(card)} disabled={quiet} testId="lang-meet-hear" voice={card.say} />}
            {audible && <button type="button" className="lx-slow" onClick={() => say(card, true)} disabled={quiet}>{LANG.ui.slow}</button>}
            <button type="button" className={`tbtn tbtn-go lv-said ${did ? "is-done" : ""}`} onClick={onDid} disabled={quiet || did} data-testid="lang-meet-said"><Icon name="check" size={20} mono />{S.said}</button>
          </div>
          {speakOn && <SpeakPanel phase={turn.phase} takes={turn.takes} tapMic={turn.tapMic} replay={turn.replay} levelRef={turn.levelRef} compact={compact} />}
        </div>
      )}
      <Cloche open={open} onOpen={lift} />
    </div>
  );
}

function Stage({ items, place, lang, beat, did, onDid }: { items: Item[]; place: Place; lang: LangCode } & ShowStageProps) {
  const item = items[beat];
  return (
    <div className="lv">
      <div className="lv-room"><MeetScene place={place} lang={lang}>{null}</MeetScene></div>
      {item
        ? <Dish key={item.card.id} item={item} lang={lang} did={did} onDid={onDid} />
        : <LangGuess cards={items.map(({ card }) => card)} lang={lang} onDid={onDid} />}
    </div>
  );
}

export function LangMeet({ params, title, ...show }: OpeningProps & { params: LangParams; title: string }) {
  const [items] = useState(() => itemsOf(params));
  const [beats] = useState(() => beatsFor(items));
  const place = placeOf(params);
  return <ShowPlayer {...show} title={title} beats={beats} testId="lang-meet" stage={(stage) => <Stage items={items} place={place} lang={params.lang} {...stage} />} />;
}
