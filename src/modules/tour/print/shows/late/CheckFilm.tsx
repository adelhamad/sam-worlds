// Film "check": the helper is very sure; a sign hides the neck; the child
// turns the bishop and finds a gap; says what to change; the head comes down
// with a click; and the medal goes to the one who checked.
import { useMemo, type PointerEvent } from "react";
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import { pieceSolids } from "../../../../../engine/print/pieces";
import type { PieceSpec, Solid } from "../../../../../engine/print/types";
import { FILMS2 } from "../../../../../strings/print/films2";
import { Icon } from "../../../../../ui/icons/Icon";
import type { IconName } from "../../../../../content/iconNames";
import type { ShowStageProps } from "../../../show/types";
import { Helper, type HelperMood } from "../../art2d/Helper";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type ViewOptions } from "../../three/api";
import { Arrow, Pin, Tag } from "../kit/art";
import { StageCanvas, type StageBox } from "../kit/StageCanvas";
import type { Cast } from "../kit/take";
import { useFilm, type Film, type FilmPlan } from "../kit/useFilm";
import { Bubble, Dots, Swipe } from "./bits";
import { aimer, degreesFrom, useOrbit, type Pose } from "./orbit";

const T = FILMS2.check;
const OPTIONS: ViewOptions = { frame: 37, focus: 31, orbit: true, look: "front" };
const SPEC: PieceSpec = { piece: "bishop", tall: 52, wide: 25, neck: "thick", base: "flat" };
const [BODY, ...HEAD] = pieceSolids(SPEC, { flaw: "floating" });
const NECK_TOP = SPEC.tall * 0.55;
const GAP = Math.max(3, SPEC.tall * 0.13);
const WHOLE = pieceSolids({ ...SPEC, tall: SPEC.tall - GAP });

/** A board on two sticks that stands just in front of the gap, with a big tick on it. */
const BOARD: Solid[] = [
  { kind: "box", at: [-9, -19, 0], size: [2, 2, 30] }, { kind: "box", at: [9, -19, 0], size: [2, 2, 30] },
  { kind: "box", at: [0, -21, 22], size: [27, 2, 17] },
];
const TICK: Solid[] = [{ kind: "slab", thick: 1.6, outline: [[-7, 0], [-2, -5.5], [8, 6.5], [5, 8.5], [-2.2, -0.2], [-5, 2.6]] }];
const INK = { color: PLASTIC.white };
const SIGN: Cast = { board: [BOARD, { color: PLASTIC.mint, layer: 0 }], tick: [TICK, { ...INK, at: [0, -22.6, 29.5], layer: 0 }] };
const BROKEN: Cast = { body: [[BODY], INK], head: [HEAD, INK] };
const GLOW: Cast[string] = [[{ kind: "spin", profile: [[5.4, 0], [5.4, GAP - 1.4]] }], { ghost: true, color: PLASTIC.amber, at: [0, 0, NECK_TOP + 0.7] }];

interface Art {
  mood: HelperMood;
  said: number;
  gap: boolean;
  steps: number;
}

const FILM: FilmPlan<Art> = {
  art: { mood: "idle", said: 0, gap: false, steps: 0 },
  scenes: {
    sure: async ({ v, cast, wait, show }) => {
      cast({ ...SIGN, ...BROKEN });
      void v.lookAt("front", 400);
      await wait(700);
      show({ mood: "proud", said: 1 });
      tourSfx.crown();
      v.celebrate();
      await wait(1800);
      v.hop("board");
      v.hop("tick");
    },
    but: ({ v, cast, show }) => {
      cast({ ...SIGN, ...BROKEN });
      show({ mood: "proud" });
      void v.lookAt("front", 400);
    },
    float: async ({ v, cast, loop, wait, show }) => {
      cast(BROKEN);
      show({ mood: "puzzled" });
      await v.lookAt("side", 800);
      show({ gap: true });
      tourSfx.nudge();
      await loop(async () => {
        v.setModel("glow", ...GLOW);
        void v.moveModel("head", [0, 0, 1.6], 460);
        await wait(520);
        v.removeModel("glow");
        void v.moveModel("head", [0, 0, 0], 460);
        await wait(520);
      });
    },
    tell: ({ v, cast, show }) => {
      cast(BROKEN);
      show({ mood: "listen" });
      void v.lookAt("side", 400);
    },
    boss: async ({ v, cast, wait, show, loop, still }) => {
      cast({ whole: [WHOLE, { color: PLASTIC.gold }] });
      show({ mood: "happy" });
      void v.lookAt("front", 800);
      await wait(500);
      for (const steps of [1, 2, 3]) {
        show({ steps });
        tourSfx.star(steps);
        await wait(620);
      }
      v.celebrate();
      if (still) return;
      await loop(async () => {
        v.hop("whole");
        await wait(1500);
      });
    },
  },
  after: {
    but: async ({ v, wait, show }) => {
      show({ mood: "puzzled", gap: true });
      tourSfx.bonk();
      void v.moveModel("board", [0, 0, -70], 650);
      void v.moveModel("tick", [0, -22.6, -40], 650);
      await v.lookAt("side", 600);
      v.shake("head");
      await wait(500);
    },
    tell: async ({ v, wait, show }) => {
      show({ mood: "think", said: 1 });
      tourSfx.whoosh();
      await wait(420);
      show({ mood: "build" });
      await v.moveModel("head", [0, 0, 3], 240);
      await v.moveModel("head", [0, 0, -GAP], 320);
      flatSound.clunk();
      v.removeModel("head");
      v.setModel("body", WHOLE, INK);
      v.hop("body");
      v.celebrate();
      show({ mood: "happy", said: 2 });
      tourSfx.chat();
    },
  },
};

const STEPS: IconName[] = ["lens", "brain", "hand"];

function Boss({ steps }: { steps: number }) {
  return (
    <>
      <span className="pl-lt-steps">
        {STEPS.map((icon, i) => <span key={icon} className={i < steps ? "is-on" : ""}><Icon name={icon} size="1.8em" />{T.steps[i]}</span>)}
      </span>
      {steps > 2 && (
        <span className="pl-lt-medal">
          <svg viewBox="0 0 120 150" aria-hidden="true">
            <path d="M34 0h22l14 56H50zM86 0H64L50 56h20z" fill="#ff7a59" stroke="#c94d30" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="60" cy="95" r="50" fill="#c9962b" /><circle cx="60" cy="92" r="50" fill="#ffd166" /><circle cx="60" cy="92" r="40" fill="#ffe08a" stroke="#c9962b" strokeWidth="3" />
          </svg>
          <b>{T.medal}</b><i>{T.maker}</i>
        </span>
      )}
    </>
  );
}

function Drawn({ film, box, pose }: { film: Film<Art>; box: StageBox; pose: Pose }) {
  const { art, beatId, did } = film;
  const aim = useMemo(() => aimer(pose, OPTIONS.frame, box.w, box.h), [pose, box.w, box.h]);
  const helper = (child?: React.ReactNode) => <span className="pl-lt-corner"><Helper mood={art.mood} size="100%" />{child}</span>;
  // Beside the gap, on the right of the picture from wherever the camera stands.
  const beside = aim([Math.cos(pose.turn) * 14, Math.sin(pose.turn) * 14, NECK_TOP + GAP / 2]);
  const gap = (word: string) => <Pin at={beside} dx={34}><span className="pl-lt-point"><Arrow turn={180} /><Tag tone="amber">{word}</Tag></span></Pin>;
  switch (beatId) {
    case "sure": return <><span className="pl-lt-shield" />{helper(art.said > 0 && <Bubble tone="yes">{T.done}</Bubble>)}</>;
    case "but": return <>{helper()}{!did && <Pin at={aim([0, 0, SPEC.tall + 4])} hold="foot"><Swipe /></Pin>}{did && art.gap && gap(T.gap)}</>;
    case "float": return <><span className="pl-lt-shield" />{helper()}{art.gap && gap(T.air)}</>;
    case "tell": return (
      <>
        <span className="pl-lt-shield" />
        <span className="pl-lt-chat is-top">{did && <Bubble mine>{T.fix}</Bubble>}</span>
        {helper(did && art.said > 0 && <Bubble key={art.said} tone={art.said > 1 ? "yes" : "plain"}>{art.said > 1 ? T.sorry : <Dots />}</Bubble>)}
        {!did && (
          <span className="pl-lt-compose">
            <Bubble mine>{T.fix}</Bubble>
            <button type="button" className="pl-key" onClick={film.onDid} data-testid="film-send">
              <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 6l26 10L3 26l4-10z" fill="currentColor" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" /></svg>{T.send}
            </button>
          </span>
        )}
      </>
    );
    default: return <><span className="pl-lt-shield" /><Boss steps={art.steps} /></>;
  }
}

export function CheckFilm(props: ShowStageProps) {
  const { film, pose, hands } = useOrbit(useFilm(props, FILM), OPTIONS);
  // From here the sign no longer covers the neck.
  const seen = degreesFrom(pose, "front") > 52;
  const turned = (e: PointerEvent, hand: (e: PointerEvent) => void) => {
    hand(e);
    if (film.beatId === "but" && seen && !film.did) film.onDid();
  };
  return (
    <div className="pl-lt" {...hands} onPointerMove={(e) => turned(e, hands.onPointerMove)} onPointerUp={(e) => turned(e, hands.onPointerUp)}>
      <StageCanvas film={film} options={OPTIONS} label={T.view}>{(box) => <Drawn film={film} box={box} pose={pose} />}</StageCanvas>
    </div>
  );
}
