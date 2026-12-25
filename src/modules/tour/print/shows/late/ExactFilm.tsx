// Film "exact": the jam joke; then the words are added one by one and the odd
// thing in the picture grows into the see-through rook that was meant; the
// five questions of a good request; and the rook meets the idea.
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import type { PieceSpec, Solid } from "../../../../../engine/print/types";
import { pieceSolids } from "../../../../../engine/print/pieces";
import { FILMS2 } from "../../../../../strings/print/films2";
import type { IconName } from "../../../../../content/iconNames";
import { Icon } from "../../../../../ui/icons/Icon";
import type { ShowStageProps } from "../../../show/types";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type ViewOptions } from "../../three/api";
import { Pin, Tag } from "../kit/art";
import { StageCanvas, type StageBox } from "../kit/StageCanvas";
import type { Cast } from "../kit/take";
import { useFilm, type Film, type FilmPlan } from "../kit/useFilm";
import { Bubble, Sheet, Span } from "./bits";
import { follow } from "./follow";
import { Kitchen } from "./Kitchen";

const T = FILMS2.exact;
const OPTIONS: ViewOptions = { frame: 37, focus: 36, orbit: false };

/** What the helper makes after 0, 1, 2, 3 and 4 details. */
const VAGUE: PieceSpec = { piece: "pawn", tall: 66, wide: 26, neck: "thick", base: "round" };
const TRIES: PieceSpec[] = [
  VAGUE,
  { ...VAGUE, piece: "rook", notches: 6 },
  { ...VAGUE, piece: "rook", notches: 6, tall: 50 },
  { ...VAGUE, piece: "rook", notches: 6, tall: 50, base: "flat" },
  { ...VAGUE, piece: "rook", notches: 4, tall: 50, base: "flat" },
];
const MADE: Solid[][] = TRIES.map((spec) => pieceSolids(spec));
const ROOK = MADE[4];
const COLOURS = [PLASTIC.coral, PLASTIC.coral, PLASTIC.gold, PLASTIC.gold, PLASTIC.violet];
const WISH: Cast[string] = [ROOK, { ghost: true, color: PLASTIC.sky }];

interface Art {
  kitchen: "ready" | "said" | "done";
  words: number;
  cards: number;
  won: boolean;
}

const FILM: FilmPlan<Art> = {
  art: { kitchen: "ready", words: 0, cards: 0, won: false },
  scenes: {
    game: async ({ cast, wait, show }) => {
      cast({});
      await wait(1900);
      tourSfx.chat(true);
      show({ kitchen: "said" });
    },
    jam: async ({ cast, wait, show }) => {
      cast({});
      show({ kitchen: "said" });
      await wait(700);
      show({ kitchen: "done" });
      tourSfx.hop();
      await wait(560);
      flatSound.clunk();
    },
    more: async (take) => {
      const { v } = take;
      take.cast({ wish: WISH, made: [MADE[0], { color: COLOURS[0] }] });
      void v.lookAt("hero", 500);
      await follow(take, (art) => art.words, (words, before) => {
        if (before === undefined) return;
        v.setModel("made", MADE[words], { color: COLOURS[words] });
        v.hop("made");
        tourSfx.star(words);
        if (words === MADE.length - 1) v.celebrate();
      });
    },
    five: async ({ cast, wait, show }) => {
      cast({});
      await wait(300);
      for (const cards of [1, 2, 3, 4, 5]) {
        show({ cards });
        tourSfx.flip();
        await wait(720);
      }
    },
    win: async ({ v, cast, wait, show }) => {
      cast({ wish: WISH, made: [ROOK, { color: PLASTIC.violet, at: [70, 0, 0] }] });
      void v.lookAt("front", 500);
      await wait(700);
      await v.moveModel("made", [0, 0, 0], 900);
      v.removeModel("wish");
      show({ won: true });
      tourSfx.crown();
      v.hop("made");
      v.celebrate();
    },
  },
};

function Words({ film, box }: { film: Film<Art>; box: StageBox }) {
  const { words } = film.art;
  const side = (mm: number, z: number) => box.at([mm * Math.cos(Math.PI / 6), mm * Math.sin(Math.PI / 6), z]);
  return (
    <>
      <span className="pl-lt-chat is-top is-one">
        <Bubble mine>{T.start}{T.words.slice(0, words).map((word) => <b key={word} className="pl-lt-word">, {word}</b>)}</Bubble>
      </span>
      {words >= 2 && <><Sheet size={box}><Span from={side(-19, 0)} to={side(-19, 50)} /></Sheet><Pin at={side(-19, 25)}><Tag tone="gold">{T.size}</Tag></Pin></>}
    </>
  );
}

const ICONS: IconName[] = ["pawn", "ruler", "arrow-right", "pillar", "star"];

function Cards({ count }: { count: number }) {
  return (
    <span className="pl-lt-five">
      {T.cards.map((text, i) => (
        <span key={text} className={i < count ? "is-dealt" : ""}><Icon name={ICONS[i]} size="1.9em" />{text}</span>
      ))}
    </span>
  );
}

/** The cloud of an idea round the see-through rook. */
function Cloud({ box, won }: { box: StageBox; won: boolean }) {
  const { x, y, k } = box.at([0, 0, 26], "front");
  const r = k * 30;
  return (
    <>
      <Sheet size={box}>
        <g className={`pl-lt-cloud ${won ? "is-won" : ""}`}>
          <circle cx={x} cy={y} r={r} /><circle cx={x - r * 0.9} cy={y + r * 0.95} r={r * 0.12} /><circle cx={x - r * 1.05} cy={y + r * 1.18} r={r * 0.07} />
        </g>
      </Sheet>
      {won && <span className="pl-lt-high"><Tag tone="yes">{T.win}</Tag></span>}
    </>
  );
}

function Drawn({ film, box }: { film: Film<Art>; box: StageBox }) {
  const { art, beatId } = film;
  if (beatId === "game" || beatId === "jam") return <Kitchen step={art.kitchen} />;
  if (beatId === "more") return <Words film={film} box={box} />;
  return beatId === "five" ? <Cards count={art.cards} /> : <Cloud box={box} won={art.won} />;
}

function NextWord({ film }: { film: Film<Art> }) {
  const { words } = film.art;
  if (film.beatId !== "more" || words >= T.words.length) return null;
  const add = () => {
    film.show({ words: words + 1 });
    if (words + 1 === T.words.length) film.onDid();
  };
  return <button key={words} type="button" className="pl-key is-calling" onClick={add} data-testid="film-word"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16" stroke="currentColor" strokeWidth="5" strokeLinecap="round" /></svg>{T.words[words]}</button>;
}

const FLAT = ["game", "jam", "five"];

export function ExactFilm(props: ShowStageProps) {
  const film = useFilm(props, FILM);
  const flat = FLAT.includes(film.beatId);
  return (
    <StageCanvas film={film} options={OPTIONS} label={T.view} hasDock dock={<NextWord film={film} />} dim={flat ? "gone" : "none"} className={flat ? "is-flat" : ""}>
      {(box) => <Drawn film={film} box={box} />}
    </StageCanvas>
  );
}
