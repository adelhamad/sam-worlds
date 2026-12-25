// Film "ai": the helper says hello, writes code in a flash, gets a request
// with hardly any words in it and guesses the rest; then why (only words get
// through to it), and who belongs to the team — and what stays locked up.
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import { pieceSolids } from "../../../../../engine/print/pieces";
import type { Solid } from "../../../../../engine/print/types";
import { FILMS2 } from "../../../../../strings/print/films2";
import { ChessPiece } from "../../../../../ui/chess/ChessPiece";
import { Icon } from "../../../../../ui/icons/Icon";
import type { IconName } from "../../../../../content/iconNames";
import { Pogo } from "../../../../../ui/tour/Pogo";
import type { ShowStageProps } from "../../../show/types";
import { Helper, type HelperMood } from "../../art2d/Helper";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type ViewOptions } from "../../three/api";
import { Tag } from "../kit/art";
import { StageCanvas, type StageBox } from "../kit/StageCanvas";
import type { Cast, Take } from "../kit/take";
import { useFilm, type Film, type FilmPlan } from "../kit/useFilm";
import { Bubble, CodeCard, Dots, Sheet } from "./bits";
import { codeLength, typeOut, type CodeBit } from "./tools";

const T = FILMS2.ai;
const OPTIONS: ViewOptions = { frame: 38, focus: 34, orbit: false };

/** What the streaming program really makes. */
const PROGRAM: CodeBit[][] = [
  ["cylinder(h = ", { n: 5 }, ", r = ", { n: 13 }, ");"],
  ["cylinder(h = ", { n: 32 }, ", r1 = ", { n: 9 }, ", r2 = ", { n: 5 }, ");"],
  ["translate([0, 0, ", { n: 38 }, "])"],
  ["  sphere(r = ", { n: 9 }, ");"],
];
const LETTERS = codeLength(PROGRAM);
const MADE: Solid[] = [
  { kind: "spin", profile: [[13, 0], [13, 5]] }, { kind: "spin", profile: [[9, 0], [5, 32]] }, { kind: "ball", at: [0, 0, 38], r: 9 },
];
/** Nobody said which piece, how tall or on what foot: a giant with a horse's head on a wobbly bowl. */
const ODD = pieceSolids({ piece: "queen", tall: 66, wide: 24, neck: "thin", base: "round" }, { flaw: "wrong-head", gotHead: "knight" });
const ODD_IN: Cast = { odd: [ODD, { color: PLASTIC.coral }] };

interface Art {
  mood: HelperMood;
  /** Bubbles that are there. */
  said: number;
  typed: number;
  /** Labels / cards that are there. */
  count: number;
  try: "" | "idea" | "words" | "got";
}

/** A wobbly thing never stands quite still. */
async function wobble({ v, wait, loop, still }: Take<Art>) {
  if (still) return;
  await loop(async () => {
    v.shake("odd");
    await wait(900);
  });
}

const FILM: FilmPlan<Art> = {
  art: { mood: "idle", said: 0, typed: 0, count: 0, try: "" },
  scenes: {
    who: async ({ cast, wait, show }) => {
      cast({});
      await wait(900);
      tourSfx.chat(true);
      show({ said: 1, mood: "listen" });
      await wait(1700);
      tourSfx.chat();
      show({ said: 2, mood: "happy" });
      await wait(2000);
      show({ mood: "idle" });
    },
    can: async (take) => {
      const { v, cast, wait, show, tween, still } = take;
      cast({ made: [MADE, { color: PLASTIC.gold }] });
      v.setCut(0);
      void v.lookAt("hero", 500);
      show({ mood: "build" });
      await wait(500);
      await Promise.all([
        typeOut(take, LETTERS / 2, (typed) => show({ typed: typed * 2 }), () => tourSfx.tick()),
        still ? null : tween(LETTERS * 24, (t) => v.setCut(49 * t)),
      ]);
      v.setCut(null);
      show({ mood: "proud" });
      v.hop("made");
      v.celebrate();
      tourSfx.star(3);
    },
    vague: ({ v, cast, show }) => {
      cast({});
      void v.lookAt("hero", 500);
      show({ mood: "listen" });
    },
    guess: async (take) => {
      const { v, cast, wait, show } = take;
      cast(ODD_IN);
      void v.lookAt("front", 700);
      show({ mood: "puzzled" });
      await wait(900);
      for (const count of [1, 2, 3]) {
        tourSfx.pop();
        show({ count });
        await wait(700);
      }
      await wobble(take);
    },
    you: async ({ cast, wait, show, loop, still }) => {
      cast({});
      if (still) {
        show({ try: "got", mood: "puzzled" });
        return;
      }
      await wait(700);
      await loop(async () => {
        show({ try: "idea", mood: "listen" });
        await wait(700);
        tourSfx.bonk();
        await wait(1100);
        show({ try: "words" });
        tourSfx.whoosh();
        await wait(900);
        tourSfx.chat();
        show({ try: "got", mood: "puzzled" });
        await wait(3000);
      });
    },
    team: async ({ cast, wait, show }) => {
      cast({});
      show({ mood: "happy" });
      await wait(1500);
      for (const count of [1, 2, 3]) {
        show({ count });
        tourSfx.flip();
        await wait(650);
      }
      await wait(250);
      flatSound.clunk();
      show({ count: 4 });
    },
  },
  after: {
    vague: async (take) => {
      const { v, wait, show } = take;
      tourSfx.whoosh();
      show({ mood: "think", said: 1 });
      await wait(550);
      show({ mood: "proud", said: 2 });
      tourSfx.chat();
      v.setModel("odd", ODD, { color: PLASTIC.coral, at: [0, 0, -80] });
      await v.moveModel("odd", [0, 0, 0], 520);
      flatSound.clunk();
      await wobble(take);
    },
  },
};

function Hello({ art }: { art: Art }) {
  return (
    <span className="pl-lt-hello">
      <span className="pl-lt-chat">
        {art.said > 0 && <Bubble mine>{T.hi}</Bubble>}
        {art.said > 1 && <Bubble>{T.hello}</Bubble>}
      </span>
      <span className="pl-lt-robot"><Helper mood={art.mood} size="100%" /><Tag tone="gold">{T.helper}</Tag></span>
    </span>
  );
}

function Ask({ film }: { film: Film<Art> }) {
  const { art, did } = film;
  return (
    <>
      <span className="pl-lt-chat is-top">{did && <Bubble mine>{T.ask}</Bubble>}</span>
      <span className="pl-lt-corner">
        <Helper mood={art.mood} size="100%" />
        {did && art.said > 0 && <Bubble key={art.said}>{art.said > 1 ? T.done : <Dots />}</Bubble>}
      </span>
      {!did && (
        <span className="pl-lt-compose">
          <Bubble mine>{T.ask}</Bubble>
          <button type="button" className="pl-key" onClick={film.onDid} data-testid="film-send">
            <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 6l26 10L3 26l4-10z" fill="currentColor" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" /></svg>{T.send}
          </button>
        </span>
      )}
    </>
  );
}

/** Lines from what nobody said to the place where it shows. */
function Unsaid({ box, count, mood }: { box: StageBox; count: number; mood: HelperMood }) {
  const at = (x: number, z: number) => box.at([x, 0, z], "front");
  // [height of the word, side, the place it asks about]
  const spots = ([[36, 0, at(-3, 36)], [57, box.w, at(8, 56)], [14, box.w, at(8, 4)]] as const).slice(0, count);
  return (
    <>
      <Sheet size={box}>{spots.map(([z, x, to], i) => <path key={i} className="pl-lt-lead" d={`M${x === 0 ? 40 : x - 40} ${at(0, z).y}L${to.x} ${to.y}`} />)}</Sheet>
      {spots.map(([z, x], i) => <span key={i} className={`pl-lt-edge pl-lt-bob ${x === 0 ? "is-left" : ""}`} style={{ top: at(0, z).y }}><Tag tone="amber">{T.unsure[i]}</Tag></span>)}
      <span className="pl-lt-corner"><Helper mood={mood} size="100%" />{count > 2 && <Bubble>{T.guessed}</Bubble>}</span>
    </>
  );
}

/** Pogo's idea bounces off; the words slip through; that is all the helper gets. */
function OnlyWords({ art }: { art: Art }) {
  const got = art.try === "got";
  return (
    <span className="pl-lt-sees">
      <span className="pl-lt-sees-side is-you">
        <Pogo mood="think" size={110} className="pl-lt-mini" />
        <span className="pl-lt-idea"><Tag>{T.idea}</Tag><span key={art.try === "idea" ? "go" : "rest"} className={art.try === "idea" ? "is-bounce" : ""}><ChessPiece type="R" fit /></span></span>
      </span>
      <span className="pl-lt-sees-wall">
        <b>{T.only}</b>
        {art.try === "words" && <span className="pl-lt-sees-word"><Bubble mine>{T.ask}</Bubble></span>}
      </span>
      <span className="pl-lt-sees-side is-ai">
        <Helper mood={art.mood} size="38cqmin" />
        <span className="pl-lt-sees-got">{got && <><small>{T.sees}</small><Bubble mine>{T.ask}</Bubble></>}</span>
      </span>
    </span>
  );
}

const CARDS: IconName[] = ["boy", "home", "key"];

function Team({ art }: { art: Art }) {
  const shut = art.count > 3;
  return (
    <span className="pl-lt-team">
      <span className="pl-lt-team-row">
        <span><Icon name="boy" size="100%" /><Tag tone="gold">{T.you}</Tag></span>
        <span><Icon name="father" size="100%" /><Tag tone="gold">{T.adult}</Tag></span>
        <span><Helper mood={art.mood} size="100%" /><Tag tone="gold">{T.ai}</Tag></span>
      </span>
      <span className="pl-lt-safe">
        {CARDS.map((icon, i) => <span key={icon} className={`pl-lt-secret ${art.count > i ? "is-in" : ""}`} style={{ "--i": i - 1 } as React.CSSProperties}><Icon name={icon} size="1.7em" />{T.secrets[i]}</span>)}
        <span className={`pl-lt-safe-box ${shut ? "is-shut" : ""}`}><i /><b>{shut && <Icon name="lock" size="100%" />}</b><em>{T.safe}</em></span>
      </span>
    </span>
  );
}

function Drawn({ film, box }: { film: Film<Art>; box: StageBox }) {
  const { art, beatId } = film;
  switch (beatId) {
    case "who": return <Hello art={art} />;
    case "can": return <><span className="pl-lt-program is-small"><CodeCard lines={PROGRAM} typed={art.typed} busy /></span><span className="pl-lt-corner"><Helper mood={art.mood} size="100%" /></span></>;
    case "vague": return <Ask film={film} />;
    case "guess": return <Unsaid box={box} count={art.count} mood={art.mood} />;
    case "you": return <OnlyWords art={art} />;
    default: return <Team art={art} />;
  }
}

const FLAT = ["who", "you", "team"];

export function AiFilm(props: ShowStageProps) {
  const film = useFilm(props, FILM);
  return (
    <StageCanvas film={film} options={OPTIONS} label={T.view} dim={FLAT.includes(film.beatId) ? "gone" : "none"}>
      {(box) => <Drawn film={film} box={box} />}
    </StageCanvas>
  );
}
