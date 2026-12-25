// "Secret Slices": bread and rooks come in slices; slices go from the bottom up.
import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import type { Solid } from "../../../../../engine/print/types";
import { FILMS1 } from "../../../../../strings/print/films1";
import type { ShowStageProps } from "../../../show/types";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type PrintViewHandle, type ViewOptions } from "../../three/api";
import { Finger, Mark, Pin } from "../kit/art";
import { piece, slices } from "../kit/solids";
import { StageCanvas, type StageBox } from "../kit/StageCanvas";
import type { Cast } from "../kit/take";
import { useFilm, type Film, type FilmPlan } from "../kit/useFilm";
import "./layers.css";

const T = FILMS1.layers;
const VIEW: ViewOptions = { frame: 34, focus: 21, orbit: false };

// ---- the loaf
type Pt = [number, number];
const loafLine = (g: number): Pt[] => [
  [-10 + g, g], [10 - g, g], [10.5 - g, 13], [13 - g, 15.5], [13 - g, 19], [9, 23 - g], [0, 24.5 - g], [-9, 23 - g], [-13 + g, 19], [-13 + g, 15.5], [-10.5 + g, 13],
];
const CRUST: Solid[] = [{ kind: "slab", outline: loafLine(0), thick: 5.6 }];
const CRUMB: Solid[] = [{ kind: "slab", outline: loafLine(1.3), thick: 5.9 }];
const LOAF = 6;
function loaf(gap: number): Cast {
  const cast: Cast = {};
  for (let i = 0; i < LOAF; i++) {
    const at: [number, number, number] = [0, (i - (LOAF - 1) / 2) * gap, 0];
    cast[`crust${i}`] = [CRUST, { color: "#c07a3a", layer: 0, at }];
    cast[`crumb${i}`] = [CRUMB, { color: "#f6dfae", layer: 0, at }];
  }
  return cast;
}

// ---- the rook in ten slices
const TALL = 40;
const COUNT = 10;
const STEP = TALL / COUNT;
const ROOK = piece("rook", TALL, 27);
const PARTS = slices(ROOK, TALL, COUNT);
const tone = (i: number) => (i % 2 ? "#a48bff" : PLASTIC.violet);
function rook(gap = 0, only?: (i: number) => boolean): Cast {
  const cast: Cast = {};
  PARTS.forEach((solids, i) => {
    if (!only || only(i)) cast[`s${i}`] = [solids, { color: tone(i), at: [0, 0, i * (STEP + gap)] }];
  });
  return cast;
}

// ---- the little pyramid he builds
const SIZES = [34, 23, 12];
const FLOOR = 9;
const BLOCKS: Solid[][] = SIZES.map((w) => [{ kind: "box", at: [0, 0, 0], size: [w, w, FLOOR] }]);
const PAINT = [PLASTIC.coral, PLASTIC.gold, PLASTIC.mint];
const TRAY = [1, 2, 0];

interface Art {
  built: number;
  busy: number | null;
  hint: boolean;
  ask: boolean;
}

/** The slice hangs in the air, wobbles, and comes down. */
async function tumble(v: PrintViewHandle, id: string, high: number, rest: (ms: number) => Promise<void>) {
  v.shake(id);
  await rest(520);
  v.shake(id);
  await rest(480);
  await v.moveModel(id, [0, 0, high * 0.8], 130);
  await v.moveModel(id, [0, 0, 0], 210);
  tourSfx.bonk();
  v.shake(id);
}

const FILM: FilmPlan<Art> = {
  art: { built: 0, busy: null, hint: true, ask: false },
  scenes: {
    bread: async ({ v, cast, wait, tween, still }) => {
      cast(loaf(5.6));
      void v.lookAt("hero", 0);
      await wait(700);
      tourSfx.flip();
      const spread = (gap: number) => {
        for (let i = 0; i < LOAF; i++) for (const id of ["crust", "crumb"]) void v.moveModel(`${id}${i}`, [0, (i - (LOAF - 1) / 2) * gap, 0], 0);
      };
      await tween(800, (t) => spread(5.6 + 3.6 * t));
      // Without motion the loaf stays: the rook is the next picture anyway.
      if (still) return;
      await wait(900);
      cast(rook());
      v.shake("s0");
      await wait(700);
      tourSfx.flip();
      await tween(900, (t) => PARTS.forEach((_, i) => void v.moveModel(`s${i}`, [0, 0, i * (STEP + 1.5 * t)], 0)));
      await wait(1100);
      await tween(700, (t) => PARTS.forEach((_, i) => void v.moveModel(`s${i}`, [0, 0, i * (STEP + 1.5 * (1 - t))], 0)));
      tourSfx.place();
    },
    peel: ({ v, cast }) => { cast(rook()); void v.lookAt("hero", 500); },
    bottom: async ({ v, cast, wait, loop, show }) => {
      const top = COUNT - 3;
      const high = top * STEP;
      const crown = PARTS[top + 1];
      cast({ dream: [ROOK, { ghost: true, color: PLASTIC.violet }], top: [crown, { color: PLASTIC.coral, at: [0, 0, high] }] });
      void v.lookAt("front", 700);
      await loop(async () => {
        void v.moveModel("top", [0, 0, high], 0);
        show({ ask: false });
        await wait(700);
        await tumble(v, "top", high, wait);
        show({ ask: true });
        await wait(1900);
      });
    },
    because: async ({ v, cast, wait, loop }) => {
      void v.lookAt("hero", 700);
      await loop(async () => {
        cast({});
        for (let i = 0; i < COUNT; i++) {
          v.setModel(`s${i}`, PARTS[i], { color: tone(i), at: [0, 0, i * STEP + 16] });
          await v.moveModel(`s${i}`, [0, 0, i * STEP], 190);
          tourSfx.step(i);
          await wait(70);
        }
        v.hop(`s${COUNT - 1}`);
        await wait(2400);
      });
    },
    build: ({ v, cast }) => { cast({}); void v.lookAt("hero", 500); },
  },
  after: {
    peel: async ({ v, wait }) => {
      await wait(350);
      for (let i = 1; i < COUNT; i++) {
        v.setModel(`s${i}`, PARTS[i], { color: tone(i), at: [0, 0, i * STEP + 14] });
        void v.moveModel(`s${i}`, [0, 0, i * STEP], 200);
        await wait(85);
        tourSfx.step(i);
      }
      v.celebrate();
    },
    build: async ({ v, wait }) => {
      v.celebrate();
      for (const id of ["b0", "b1", "b2"]) {
        v.hop(id);
        await wait(110);
      }
    },
  },
};

/** The finger goes down, slices fly off; it goes up, they come back. */
function Peeler({ film, box }: { film: Film<Art>; box: StageBox }) {
  const left = useRef(COUNT);
  const grip = useRef<{ y: number; from: number } | null>(null);
  const { view, onDid, did } = film;
  const set = (raw: number) => {
    if (!view || did) return;
    const next = Math.min(COUNT, Math.max(1, Math.round(raw)));
    while (left.current > next) {
      const i = (left.current -= 1);
      const side = i % 2 ? 1 : -1;
      flatSound.bead(COUNT - i);
      void view.moveModel(`s${i}`, [side * 50, -12, i * STEP + 14], 420).then(() => { if (left.current <= i) view.removeModel(`s${i}`); });
    }
    while (left.current < next) {
      const i = left.current;
      view.setModel(`s${i}`, PARTS[i], { color: tone(i), at: [0, 0, i * STEP] });
      left.current += 1;
      flatSound.unbead();
    }
    if (left.current === 1) onDid();
  };
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    grip.current = { y: e.clientY, from: left.current };
    film.show({ hint: false });
  };
  const move = (e: PointerEvent) => {
    if (!grip.current) return;
    const k = box.at([0, 0, 20]).k;
    set(grip.current.from + (grip.current.y - e.clientY) / (k * STEP * 0.8));
  };
  const key = (e: KeyboardEvent) => { if (e.key === "ArrowDown" || e.key === " ") set(left.current - 1); };
  return (
    <button type="button" className="pl-peel" aria-label={T.peel} data-testid="film-peel" onPointerDown={down} onPointerMove={move} onPointerUp={() => { grip.current = null; }} onPointerCancel={() => { grip.current = null; }} onKeyDown={key} />
  );
}

async function lay(film: Film<Art>, i: number) {
  const { view } = film;
  const { built, busy } = film.now();
  if (!view || busy !== null || i < built) return;
  const id = `b${i}`;
  const look = (z: number) => ({ color: PAINT[i], at: [0, 0, z] as [number, number, number] });
  film.show({ busy: i });
  if (i === built) {
    view.setModel(id, BLOCKS[i], look(i * FLOOR + 24));
    await view.moveModel(id, [0, 0, i * FLOOR], 260);
    tourSfx.place();
    film.show({ built: built + 1, busy: null });
    if (built + 1 === SIZES.length) film.onDid();
    return;
  }
  // Nothing to sit on yet: it comes down, and he sees why.
  view.setModel(id, BLOCKS[i], look(i * FLOOR + 9));
  await tumble(view, id, i * FLOOR + 9, (ms) => new Promise((done) => { window.setTimeout(done, film.still ? 0 : ms); }));
  await new Promise((done) => { window.setTimeout(done, 700); });
  view.removeModel(id);
  film.show({ busy: null });
}

export function LayersStage(props: ShowStageProps) {
  const film = useFilm(props, FILM);
  const { beatId, art, did } = film;
  const tray = beatId === "build" && TRAY.map((i) => (
    <button
      key={i} type="button" className={`pl-slab-key ${i < art.built || art.busy === i ? "is-used" : ""}`} aria-label={T.slabs[i]} data-testid={`film-slab-${i}`}
      disabled={i < art.built} onClick={() => void lay(film, i)}
    >
      <svg viewBox="0 0 100 56" aria-hidden="true">
        <path d={slabPath(SIZES[i])} fill={PAINT[i]} stroke="rgba(6,16,40,.35)" strokeWidth="2.5" strokeLinejoin="round" />
        <path d={slabTop(SIZES[i])} fill="#fff" opacity="0.32" />
      </svg>
    </button>
  ));
  return (
    <StageCanvas film={film} options={VIEW} label={T.label} dock={tray} hasDock>
      {(box) => (
        <>
          {beatId === "peel" && <Peeler film={film} box={box} />}
          {beatId === "peel" && art.hint && !did && <span className="pl-peel-hint"><Finger /></span>}
          {beatId === "bottom" && art.ask && <Pin at={box.at([0, 0, 24], "front")}><Mark kind="ask" /></Pin>}
        </>
      )}
    </StageCanvas>
  );
}

const slabTop = (w: number) => `M50 ${26 - w * 0.55}L${50 + w * 1.3} 26 50 ${26 + w * 0.55} ${50 - w * 1.3} 26z`;
const slabPath = (w: number) => `M50 ${26 - w * 0.55}L${50 + w * 1.3} 26V38L50 ${38 + w * 0.55 - 1} ${50 - w * 1.3} 38V26z`;
