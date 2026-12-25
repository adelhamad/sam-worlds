// Film "fit": a 10 mm peg will not go into a 10 mm hole; the glass shows why;
// the child makes the hole a bit bigger; click; and a chess piece needs room
// on its square too.
import { useRef, type PointerEvent } from "react";
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import type { Solid } from "../../../../../engine/print/types";
import { FILMS2 } from "../../../../../strings/print/films2";
import type { ShowStageProps } from "../../../show/types";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type ViewOptions } from "../../three/api";
import { Pin, Tag } from "../kit/art";
import { piece } from "../kit/solids";
import { StageCanvas, type StageBox } from "../kit/StageCanvas";
import type { Cast } from "../kit/take";
import { useFilm, type Film, type FilmPlan } from "../kit/useFilm";
import { Sheet, Span, Stepper, Swipe } from "./bits";
import { FitLens } from "./FitLens";

const T = FILMS2.fit;
const OPTIONS: ViewOptions = { frame: 26, focus: 21, orbit: false };
const TOP = 13;
const UP = 21;
/** A square block with a round hole: a ring, and four bars that fill the corners. */
const block = (r: number): Solid[] => [
  { kind: "arc", z: 0, tall: TOP, inner: r, outer: 12.9, from: 0, to: 360 },
  ...[-1, 1].flatMap((s): Solid[] => [
    { kind: "box", at: [s * 11, 0, 0], size: [4, 26, TOP] }, { kind: "box", at: [0, s * 11, 0], size: [26, 4, TOP] },
  ]),
];
const TIGHT = block(5);
const EASY = block(5.4);
const PEG: Solid[] = [{ kind: "spin", profile: [[4.4, 0], [5, 0.7], [5, 13], [8, 15], [8, 18], [7.4, 18.6]] }];
const PEG_LOOK = { color: PLASTIC.violet };
const FIXED = { color: PLASTIC.mint };

/** The board is half as big as a real one: a square is 25, a base 15. */
const SQUARE = 25;
const squares = (dark: boolean): Solid[] => [-1, 0, 1].flatMap((x) => [-1, 0, 1].flatMap((y): Solid[] => {
  if (((x + y) % 2 !== 0) !== dark) return [];
  // Of the neighbours only a strip is needed.
  const strip = (i: number): [number, number] => (i === 0 ? [0, SQUARE] : [i * (SQUARE / 2 + 3.5), 7]);
  const [[cx, w], [cy, d]] = [strip(x), strip(y)];
  return [{ kind: "box", at: [cx, cy, 0], size: [w - 0.12, d - 0.12, 1.4] }];
}));
const BOARD: Cast = { light: [squares(false), { color: PLASTIC.white, layer: 0 }], dark: [squares(true), { color: PLASTIC.night, layer: 0 }] };
const FAT = piece("queen", 34, 29);
const RIGHT = piece("queen", 34, 15);

interface Art {
  hole: number;
  peg: number;
  sign: "" | "click" | "fat" | "right";
}

const FILM: FilmPlan<Art> = {
  art: { hole: 10, peg: UP, sign: "" },
  scenes: {
    peg: ({ v, cast }) => {
      cast({ block: [TIGHT, FIXED], peg: [PEG, { ...PEG_LOOK, at: [0, 0, UP] }] });
      void v.lookAt("hero", 400);
    },
    stuck: ({ cast }) => {
      cast({ block: [TIGHT, FIXED], peg: [PEG, { ...PEG_LOOK, at: [0, 0, TOP] }] });
      tourSfx.nudge();
    },
    gap: ({ cast }) => cast({ block: [EASY, FIXED], peg: [PEG, { ...PEG_LOOK, at: [0, 0, UP] }] }),
    slide: async ({ v, cast, wait, show, loop, still }) => {
      cast({ block: [EASY, FIXED], peg: [PEG, { ...PEG_LOOK, at: [0, 0, UP] }] });
      void v.lookAt("hero", 300);
      await wait(600);
      await loop(async (n) => {
        await v.moveModel("peg", [0, 0, 0.2], 620);
        flatSound.clunk();
        show({ sign: "click" });
        if (n === 0) v.celebrate();
        v.shake("block");
        await wait(1500);
        if (still) return;
        show({ sign: "" });
        await v.moveModel("peg", [0, 0, UP], 520);
        await wait(300);
      });
    },
    square: async ({ v, cast, wait, show }) => {
      cast({ ...BOARD, piece: [FAT, { color: PLASTIC.coral, at: [0, 0, 60] }] });
      void v.lookAt("hero", 400);
      await wait(300);
      await v.moveModel("piece", [0, 0, 1.4], 450);
      tourSfx.bonk();
      show({ sign: "fat" });
      v.shake("piece");
      await wait(1900);
      show({ sign: "" });
      await v.moveModel("piece", [0, 0, 70], 380);
      v.setModel("piece", RIGHT, { color: PLASTIC.gold, at: [0, 0, 60] });
      await v.moveModel("piece", [0, 0, 1.4], 450);
      tourSfx.place();
      show({ sign: "right" });
      v.celebrate();
    },
  },
  after: {
    peg: async ({ v, wait }) => {
      void v.moveModel("peg", [0, 0, TOP], 60);
      v.shake("peg");
      v.shake("block");
      await wait(480);
      await v.moveModel("peg", [0, 0, TOP + 3], 160);
      await v.moveModel("peg", [0, 0, TOP], 160);
      tourSfx.bonk();
      v.shake("peg");
    },
  },
};

/** The peg goes where the finger goes — until it meets the block. */
function PushPeg({ film, box }: { film: Film<Art>; box: StageBox }) {
  const { art } = film;
  const from = useRef<{ y: number; peg: number } | null>(null);
  const { k } = box.at([0, 0, UP]);
  const put = (peg: number) => {
    const next = Math.min(UP + 4, Math.max(TOP, peg));
    film.show({ peg: next });
    void film.view?.moveModel("peg", [0, 0, next], 0);
    if (next > TOP) return;
    tourSfx.bonk();
    film.onDid();
  };
  const move = (e: PointerEvent) => {
    if (from.current && !film.did) put(from.current.peg - (e.clientY - from.current.y) / k);
  };
  const up = () => { from.current = null; };
  return (
    <>
      <button
        type="button" className="pl-lt-all is-pull" aria-label={T.push} data-testid="film-peg"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); from.current = { y: e.clientY, peg: film.now().peg }; }} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "Enter") put(film.now().peg - 4); }}
      />
      <Pin at={box.at([0, 0, art.peg + 16])} dx={58}><span className="pl-lt-press-down"><Swipe way="down" /></span></Pin>
    </>
  );
}

function Drawn({ film, box }: { film: Film<Art>; box: StageBox }) {
  const { art, beatId, did } = film;
  const side = (mm: number, z: number) => box.at([mm * Math.cos(Math.PI / 6), mm * Math.sin(Math.PI / 6), z]);
  if (beatId === "peg") {
    return (
      <>
        {!did && <PushPeg film={film} box={box} />}
        <span className="pl-lt-sizes"><Tag>{T.peg}</Tag><Tag>{T.hole("10")}</Tag></span>
      </>
    );
  }
  if (beatId === "stuck") return <FitLens gap={0} card={false} />;
  if (beatId === "gap") return <FitLens gap={Math.round((art.hole - 10) * 10) / 10} card={did} />;
  if (beatId === "slide") return art.sign === "click" ? <span className="pl-lt-high"><Tag tone="yes">{T.click}</Tag></span> : null;
  const half = SQUARE / 2;
  return (
    <>
      {art.sign === "fat" && <span className="pl-lt-high"><Tag tone="amber">{T.fat}</Tag></span>}
      {art.sign === "right" && (
        <>
          <Sheet size={box}>
            <Span from={box.at([-half, -half, 1.4])} to={box.at([half, -half, 1.4])} />
            <Span from={side(-7.5, 36)} to={side(7.5, 36)} tone="yes" />
          </Sheet>
          <Pin at={box.at([0, -half, 0])} hold="head" dy={8}><Tag tone="gold">{T.square}</Tag></Pin>
          <Pin at={side(0, 38)} hold="foot"><Tag tone="yes">{T.base}</Tag></Pin>
        </>
      )}
    </>
  );
}

function Knob({ film }: { film: Film<Art> }) {
  const { hole } = film.art;
  if (film.beatId !== "gap") return null;
  return (
    <Stepper
      name={T.name} value={hole} min={10} max={10.4} step={0.2} text={hole.toFixed(1)} call={film.did ? null : "up"}
      onStep={(next) => {
        film.show({ hole: next });
        flatSound.knob();
        if (next >= 10.4) film.onDid();
      }}
    />
  );
}

export function Fit(props: ShowStageProps) {
  const film = useFilm(props, FILM);
  const near = film.beatId === "stuck" || film.beatId === "gap";
  return (
    <StageCanvas film={film} options={OPTIONS} label={T.view} hasDock dock={<Knob film={film} />} dim={near ? "dark" : "none"}>
      {(box) => <Drawn film={film} box={box} />}
    </StageCanvas>
  );
}
