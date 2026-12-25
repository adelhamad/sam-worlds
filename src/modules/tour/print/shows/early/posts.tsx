// "Helper Posts": a crane droops whichever way it turns, so posts hold its arm
// while it is soft, and snap off when it is cool.
import { useState, type PointerEvent } from "react";
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import type { Tumble, Vox } from "../../../../../engine/print/types";
import { makeVox, tumble } from "../../../../../engine/print/vox";
import { FILMS1 } from "../../../../../strings/print/films1";
import type { ShowStageProps } from "../../../show/types";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type ViewOptions } from "../../three/api";
import { Finger, Pin, Tag } from "../kit/art";
import { post } from "../kit/solids";
import { StageCanvas, type StageBox } from "../kit/StageCanvas";
import type { Cast } from "../kit/take";
import { useFilm, type Film, type FilmPlan } from "../kit/useFilm";
import { blocks, warned } from "./warned";
import "./gravity.css";

const W = FILMS1.posts;
const VIEW: ViewOptions = { frame: 28, focus: 15, orbit: false };
const CELL = 5.8;
const INK = PLASTIC.violet;
const CRANE = makeVox([6, 3, 6], (x, y, z) => (z === 0 && x <= 2) || (y === 1 && x === 1) || (y === 1 && z === 5 && x >= 1));
const SOLID = blocks(CRANE, CELL);
const UNDER = CELL * 5;
/** Under the three blocks of the arm that hang free. */
const PLACES = [3, 4, 5].map((x): [number, number, number] => [(x + 0.5 - 3) * CELL, 0, 0]);
const GOLD = { color: PLASTIC.gold, layer: 0 };
const GROWN = Array.from({ length: 10 }, (_, i) => post((UNDER * (i + 1)) / 10, 2.4));
const FULL = GROWN[9];
const FOREST: Array<[number, number, number]> = [[3, -1], [4, -1], [5, -1], [3, 1], [4, 1], [5, 1], [2.3, -1.6], [2.3, 1.6]].map(([x, y]) => [(x + 0.5 - 3) * CELL, y * CELL * 0.8, 0]);

const TURNS: Tumble[] = ["right", "right", "back", "left", "front", "right"];

const crane = (more: Cast = {}): Cast => ({ it: [SOLID, { color: INK }], ...more });
const standing = (): Cast => Object.fromEntries(PLACES.map((at, i) => [`p${i}`, [FULL, { ...GOLD, at }]]));

interface Art {
  grown: number;
  snapped: number[];
  binned: number;
}

const FILM: FilmPlan<Art> = {
  art: { grown: 0, snapped: [], binned: 0 },
  scenes: {
    cant: async ({ v, cast, loop, wait }) => {
      cast({ it: [SOLID, warned(CRANE, INK)] });
      void v.lookAt("hero", 0);
      let vox: Vox = CRANE;
      await loop(async (n) => {
        await wait(1000);
        const way = TURNS[n % TURNS.length];
        vox = tumble(vox, way);
        await v.tipModel("it", way, blocks(vox, CELL), warned(vox, INK), 560);
        flatSound.clunk();
        tourSfx.nudge();
      });
    },
    post: ({ v, cast }) => { cast({ it: [SOLID, warned(CRANE, INK)] }); void v.lookAt("hero", 500); },
    hold: async ({ v, cast, loop, wait }) => {
      void v.lookAt("hero", 500);
      cast(crane(standing()));
      await loop(async () => {
        v.setCut(UNDER - 9);
        await v.setNozzle([0, 0, UNDER - 8], 250);
        flatSound.motor(4);
        await v.printTo(UNDER, 1300);
        await v.printTo(UNDER + CELL, 3000);
        await v.setNozzle(null);
        v.setCut(null);
        for (let i = 0; i < 3; i++) v.hop(`p${i}`);
        await wait(2000);
      });
    },
    snap: ({ v, cast }) => { cast(crane(standing())); void v.lookAt("front", 600); },
    few: async ({ v, cast, loop, wait, show }) => {
      void v.lookAt("hero", 600);
      await loop(async () => {
        cast(crane({ ...standing(), ...Object.fromEntries(FOREST.map((at, i) => [`f${i}`, [FULL, { ...GOLD, at }]])) }));
        show({ binned: 0 });
        await wait(1500);
        for (let i = 0; i < FOREST.length; i++) {
          const [x, y] = FOREST[i];
          flatSound.snap();
          void v.moveModel(`f${i}`, [x + 3, y - 12, 9], 220).then(() => v.moveModel(`f${i}`, [19, -34, -26], 330)).then(() => {
            v.removeModel(`f${i}`);
            show({ binned: i + 1 });
          });
          await wait(230);
        }
        await wait(700);
        v.hop("it");
        await wait(2800);
      });
    },
  },
  after: {
    post: ({ v }) => {
      v.setModel("it", SOLID, { color: INK });
      v.celebrate();
      for (let i = 0; i < 3; i++) v.hop(`p${i}`);
    },
    snap: async ({ v, wait }) => {
      // Free: it does not droop, it is hard now.
      await wait(350);
      v.shake("it");
      v.celebrate();
    },
  },
};

/** Every tap grows the next post. */
function Grower({ film, box }: { film: Film<Art>; box: StageBox }) {
  const { view, did, art } = film;
  const [busy, setBusy] = useState(false);
  const tap = async () => {
    const { grown } = film.now();
    if (!view || busy || did || grown >= PLACES.length) return;
    setBusy(true);
    flatSound.grow();
    for (let size = 0; size < GROWN.length; size++) {
      view.setModel(`p${grown}`, GROWN[size], { ...GOLD, at: PLACES[grown] });
      if (!film.still) await new Promise((done) => { requestAnimationFrame(done); });
    }
    film.show({ grown: grown + 1 });
    setBusy(false);
    if (grown + 1 === PLACES.length) film.onDid();
  };
  return (
    <button type="button" className="pl-grow" aria-label={W.grow} data-testid="film-grow" onClick={() => void tap()}>
      {!did && art.grown < PLACES.length && <Pin at={box.at(PLACES[art.grown])}><span className="pl-grow-spot" /></Pin>}
    </button>
  );
}

/** Posts break when a finger runs across them. */
function Swiper({ film, box }: { film: Film<Art>; box: StageBox }) {
  const { view, art, did } = film;
  const spots = PLACES.map(([x]) => ({ x: box.at([x, 0, 0], "front").x, top: box.at([x, 0, UNDER], "front").y, foot: box.at([x, 0, 0], "front").y }));
  const over = (e: PointerEvent<HTMLButtonElement>) => {
    if (!view || did || (e.pointerType !== "mouse" ? false : e.buttons === 0)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const [x, y] = [e.clientX - rect.left, e.clientY - rect.top];
    spots.forEach((post, i) => {
      if (Math.abs(post.x - x) > 16 || y < post.top - 12 || y > post.foot + 24) return;
      snap(i, e.movementX < 0 ? -1 : 1);
    });
  };
  const snap = (i: number, side: number) => {
    const { snapped } = film.now();
    if (snapped.includes(i) || !view) return;
    flatSound.snap();
    const [x] = PLACES[i];
    void view.moveModel(`p${i}`, [x + side * 5, -10, 5], 130).then(() => view.moveModel(`p${i}`, [x + side * 46, -24, -30], 420)).then(() => view.removeModel(`p${i}`));
    film.show({ snapped: [...snapped, i] });
    if (snapped.length + 1 === PLACES.length) film.onDid();
  };
  const next = [0, 1, 2].find((i) => !art.snapped.includes(i));
  return (
    <>
      <button
        type="button" className="pl-swipe" aria-label={W.snap} data-testid="film-swipe" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); over(e); }} onPointerMove={over}
        onKeyDown={(e) => { if (next !== undefined && (e.key === " " || e.key === "Enter")) snap(next, 1); }}
      />
      {art.snapped.length === 0 && !did && <span className="pl-swipe-hint" style={{ left: spots[0].x, top: (spots[0].top + spots[0].foot) / 2 }}><Finger /></span>}
      {art.snapped.map((i) => [0, 1, 2, 3, 4].map((n) => (
        <i key={`${i}${n}`} className="pl-crumb" style={{ left: spots[i].x, top: spots[i].top + (n % 2) * (spots[i].foot - spots[i].top) * 0.9, "--dx": `${(n - 2) * 18}px` } as React.CSSProperties} />
      )))}
    </>
  );
}

function Bin({ count }: { count: number }) {
  return (
    <div className="pl-bin">
      <svg viewBox="0 0 130 116" aria-hidden="true">
        {Array.from({ length: Math.min(8, count) }, (_, i) => <rect key={i} x={24 + ((i * 37) % 72)} y={8 + ((i * 11) % 16)} width="9" height="44" rx="3" fill="#ffc34d" stroke="#c9962b" strokeWidth="2" transform={`rotate(${((i * 53) % 60) - 30} ${28 + ((i * 37) % 72)} 30)`} />)}
        <path d="M12 38h106l-9 68c-1 6-4 8-9 8H30c-5 0-8-2-9-8z" fill="#5fd68b" stroke="#33a05f" strokeWidth="4" strokeLinejoin="round" />
        <rect x="6" y="32" width="118" height="14" rx="7" fill="#8ceab0" stroke="#33a05f" strokeWidth="4" />
        <g fill="none" stroke="#0f5a30" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
          {[0, 120, 240].map((a) => <path key={a} d="M56 66l9-13 12 17M79 60l-1 11-11-2" transform={`rotate(${a} 65 79)`} />)}
        </g>
      </svg>
    </div>
  );
}

export function PostsStage(props: ShowStageProps) {
  const film = useFilm(props, FILM);
  const { beatId, art } = film;
  return (
    <StageCanvas film={film} options={VIEW} label={W.label}>
      {(box) => (
        <>
          {beatId === "post" && <Grower film={film} box={box} />}
          {beatId === "hold" && <Pin at={box.at([PLACES[1][0], -9, 0])}><Tag tone="gold">{W.name}</Tag></Pin>}
          {beatId === "snap" && <Swiper film={film} box={box} />}
          {beatId === "few" && <Bin count={art.binned} />}
        </>
      )}
    </StageCanvas>
  );
}
