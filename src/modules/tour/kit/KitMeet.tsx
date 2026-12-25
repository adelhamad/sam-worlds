// The show of a kit lesson, made from its intro slides (KitParams.intro): each
// slide's picture hides under a cloth, its lines are told one at a time while
// the picture moves, and at the end he finds one of the pictures again.
import { useState } from "react";
import { tourSfx } from "../../../engine/feedback/tourSfx";
import type { KitSlide } from "../../../engine/kit/types";
import { SHOW } from "../../../strings/show";
import { usePickCard } from "../show/pickCard";
import { ShowPlayer } from "../show/ShowPlayer";
import type { OpeningProps, ShowBeat, ShowStageProps } from "../show/types";
import { KitArtView } from "./KitArtView";
import "../../../ui/tour/tour-base.css";
import "./kitMeet.css";
import "./kitMeetFx.css";

const S = SHOW.kit;

interface Scene {
  slide: KitSlide;
  /** 0 = under the cloth (or the title card of a slide without a picture), then one per line. */
  part: number;
  recall?: boolean;
}

type KitBeat = ShowBeat & { scene: Scene };

function beatsFor(slides: KitSlide[]): KitBeat[] {
  const beats = slides.flatMap((slide, s) => {
    const cloth: KitBeat = { id: `${s}`, say: slide.title, scene: { slide, part: 0 }, ...(slide.art ? { ask: S.cloth, mood: "sneak" } : { mood: "cheer" }) };
    return [cloth, ...slide.lines.map((say, l): KitBeat => ({ id: `${s}.${l}`, say, scene: { slide, part: l + 1 } }))];
  });
  const pictured = slides.filter((slide) => slide.art);
  if (pictured.length < 2) return beats;
  return [...beats, { id: "recall", say: S.recall(pictured[0].title), ask: S.recallAsk, mood: "think", scene: { slide: pictured[0], part: 0, recall: true } }];
}

/** Three drawn sparkles that twinkle around the badge. */
function Twinkles() {
  return (
    <span className="kx-meet-twinkles" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <svg key={i} viewBox="-12 -12 24 24" className={`is-${i}`}><path d="M0-11 2.6-2.6 11 0 2.6 2.6 0 11-2.6 2.6-11 0-2.6-2.6Z" /></svg>
      ))}
    </span>
  );
}

function Badge({ scene, did, onDid }: { scene: Scene; did: boolean; onDid: () => void }) {
  const [pokes, setPokes] = useState(0);
  const { slide, part } = scene;
  if (!slide.art) return <p className="kx-meet-words" key={part}>{part === 0 ? slide.title : slide.lines[part - 1]}</p>;
  const poke = () => {
    tourSfx.hop();
    setPokes((n) => n + 1);
    if (part === 0) onDid();
  };
  const covered = part === 0 && !did && pokes === 0;
  return (
    <div className={`kx-meet-slide is-part-${part % 3}`}>
      <Twinkles />
      <button type="button" className="kx-meet-badge" onClick={poke} aria-label={covered ? S.cloth : slide.title} data-testid="kit-meet-art">
        <span className="kx-meet-glow" aria-hidden="true" />
        <span className="kx-meet-rim" aria-hidden="true" />
        <span className="kx-meet-orbit" aria-hidden="true"><i /><i /><i /></span>
        <span key={`${part}.${pokes}`} className={`kx-meet-art ${slide.art.kind === "clock" ? "is-clock" : ""} ${covered ? "is-covered" : ""} is-boing`}><KitArtView art={slide.art} spot="badge" /></span>
        {part === 0 && (
          <svg className={`kx-meet-cloth ${covered ? "" : "is-off"}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M8 58C6 20 26 2 50 2s44 18 42 56l4 34c-8 7-14 0-20 1s-10 6-18 3-12-3-19 0-12-4-18-3-13 5-17-1Z" fill="#ff5d73" stroke="#16123a" strokeWidth="3" strokeLinejoin="round" />
            <path d="M30 20c-6 18-8 40-8 62M52 12c2 24 0 50-2 76M72 22c6 18 8 38 7 60" fill="none" stroke="#c23a54" strokeWidth="4" strokeLinecap="round" />
          </svg>
        )}
      </button>
    </div>
  );
}

function Recall({ slides, right, onDid }: { slides: KitSlide[]; right: KitSlide; onDid: () => void }) {
  const cards = slides.filter((slide) => slide.art).slice(0, 4).reverse();
  const game = usePickCard(right.title, onDid);
  return (
    <div className="kx-meet-recall">
      {cards.map(({ art, title }) => art && (
        <button
          key={game.tapped?.id === title ? `${title}.${game.tapped.n}` : title} type="button" className={`kx-meet-card ${game.look(title)}`}
          onClick={() => game.tap(title)} aria-label={title} data-testid="kit-meet-card" data-right={title === right.title ? "1" : "0"}
        >
          <span className={`kx-meet-art ${art.kind === "clock" ? "is-clock" : ""}`}><KitArtView art={art} spot="badge" /></span>
        </button>
      ))}
    </div>
  );
}

function Stage({ beats, slides, beat, did, onDid }: { beats: KitBeat[]; slides: KitSlide[] } & ShowStageProps) {
  const { scene } = beats[beat];
  if (scene.recall) return <Recall slides={slides} right={scene.slide} onDid={onDid} />;
  return <Badge key={slides.indexOf(scene.slide)} scene={scene} did={did} onDid={onDid} />;
}

export function KitMeet({ slides, title, ...show }: OpeningProps & { slides: KitSlide[]; title: string }) {
  const [beats] = useState(() => beatsFor(slides));
  return <ShowPlayer {...show} title={title} beats={beats} testId="kit-meet" stage={(stage) => <Stage beats={beats} slides={slides} {...stage} />} />;
}
