// The last picture of a language show: the cards lie face up and one is meant —
// heard, or (without a voice) shown by its meaning. Two rounds. Another card
// than the one meant says what IT is, then the question comes again.
import { useCallback, useEffect, useState } from "react";
import { tourSfx } from "../../../engine/feedback/tourSfx";
import type { LangCard, LangCode } from "../../../engine/lang/types";
import { mulberry32, shuffle } from "../../../engine/rng";
import { LANG } from "../../../strings/lang";
import { SHOW } from "../../../strings/show";
import { useShowTold } from "../show/showContext";
import { MeaningFace, PhraseFace, Speaker } from "./LangFaces";
import { useVoice } from "./useVoice";

const ROUNDS = 2;
const MAX_CARDS = 4;

/** The same words, the same order: a show looks alike every time. */
function seedOf(cards: LangCard[]): number {
  return [...cards.map((card) => card.id).join()].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7);
}

export function LangGuess({ cards, lang, onDid }: { cards: LangCard[]; lang: LangCode; onDid: () => void }) {
  const [{ table, goals }] = useState(() => {
    const rng = mulberry32(seedOf(cards));
    const some = shuffle(rng, cards).slice(0, MAX_CARDS);
    return { table: some, goals: shuffle(rng, some).slice(0, ROUNDS) };
  });
  const told = useShowTold();
  const { canSay, say } = useVoice(lang);
  const spoken = table.every((card) => canSay(card));
  const [round, setRound] = useState(0);
  const [miss, setMiss] = useState<{ id: string; n: number } | null>(null);
  const [hit, setHit] = useState<string | null>(null);
  const over = round >= goals.length;
  const goal = goals[Math.min(round, goals.length - 1)];

  // Ask (again): at the start of a round, and after a card that was not meant.
  const missN = miss?.n ?? 0;
  useEffect(() => {
    if (!told || !spoken || over || hit) return undefined;
    const id = window.setTimeout(() => say(goal), missN ? 1700 : 400);
    return () => window.clearTimeout(id);
  }, [told, spoken, over, hit, goal, missN, say]);

  const nextRound = useCallback(() => {
    setHit(null);
    setMiss(null);
    setRound((n) => n + 1);
    if (round + 1 >= goals.length) onDid();
  }, [round, goals.length, onDid]);
  useEffect(() => {
    if (!hit) return undefined;
    const id = window.setTimeout(nextRound, 1100);
    return () => window.clearTimeout(id);
  }, [hit, nextRound]);

  const tap = (card: LangCard) => {
    if (hit) return;
    if (over) {
      say(card); // the party: every card may be heard once more
      return;
    }
    if (card.id === goal.id) {
      tourSfx.star(round + 1);
      setHit(card.id);
      return;
    }
    tourSfx.nudge();
    if (spoken) say(card);
    setMiss({ id: card.id, n: missN + 1 });
  };
  const look = (id: string) => {
    if (over) return "is-party";
    if (hit === id) return "is-found";
    return miss?.id === id ? "is-no" : "";
  };
  return (
    <div className="lv-game">
      <div className="lv-clue">
        {over && <span className="lv-party">{SHOW.lang.party}</span>}
        {!over && spoken && <Speaker label={LANG.ui.listenAgain} onClick={() => say(goal)} voice={goal.say} testId="lang-meet-clue" />}
        {!over && !spoken && <MeaningFace card={goal} />}
      </div>
      <div className={`lv-cards ${table.some((card) => card.letter) ? "is-letters" : ""}`}>
        {table.map((card, i) => (
          <button
            key={miss?.id === card.id ? `${card.id}.${miss.n}` : card.id} type="button" className={`lv-pick ${look(card.id)}`} style={{ "--i": i } as React.CSSProperties}
            onClick={() => tap(card)} data-testid="lang-meet-pick" data-right={!over && card.id === goal.id ? "1" : "0"}
          >
            <PhraseFace card={card} lang={lang} />
            {(over || hit === card.id) && <span className="lv-en">{card.letter ? LANG.meet.soundsLike(card.en) : card.en}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
