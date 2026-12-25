// Film "profile": every piece has a wide foot; one with a tiny foot falls when
// the child pushes it, one with a wide foot only wobbles; a neck that is too
// thin snaps; and foot, neck and head light up one by one.
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import { pieceSolids } from "../../../../../engine/print/pieces";
import type { Solid } from "../../../../../engine/print/types";
import { FILMS2 } from "../../../../../strings/print/films2";
import type { ShowStageProps } from "../../../show/types";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type ViewOptions } from "../../three/api";
import { Finger, Hand, Pin, Tag } from "../kit/art";
import { between, lying, piece, radiusAt } from "../kit/solids";
import { StageCanvas, type StageBox } from "../kit/StageCanvas";
import type { Cast, Take } from "../kit/take";
import { useFilm, type Film, type FilmPlan } from "../kit/useFilm";
import { Sheet, Span, Swipe } from "./bits";

const T = FILMS2.profile;
const OPTIONS: ViewOptions = { frame: 34, focus: 20, orbit: false, look: "front" };
const TALL = 44;
const WIDE = 26;
const GOOD = piece("pawn", TALL, WIDE);
/** The same pawn on a foot like a coin: everything below its waist is pulled in. */
const TIPPY: Solid[] = GOOD.map((solid) => (solid.kind === "spin"
  ? { ...solid, profile: solid.profile.map(([r, z]): [number, number] => [z < 13 ? r * (0.24 + 0.3 * (z / 13)) : r, z]) } : solid));
const TIPPY_LIES = lying(TIPPY, TALL);

const ROW = (["pawn", "rook", "queen", "bishop"] as const).map((name, i) => ({ name, x: -24 + i * 16, tall: { pawn: 27, rook: 30, queen: 42, bishop: 37 }[name], color: [PLASTIC.violet, PLASTIC.coral, PLASTIC.gold, PLASTIC.mint][i] }));
const FOOT = 14.5;
const ROW_IN: Cast = Object.fromEntries(ROW.map(({ name, x, tall, color }) => [name, [piece(name, tall, FOOT), { color, at: [x, 0, 0] }]]));

const SLIM = piece("bishop", TALL + 4, 24, { neck: "thin" });
const THIN = pieceSolids({ piece: "bishop", tall: TALL + 4, wide: 24, neck: "thin", base: "flat" }, { flaw: "thin-neck" });
const CRACK = 20.3;
const STUMP = between(THIN, 0, CRACK);
const HEAD = between(THIN, CRACK, TALL + 4);
const HEAD_TALL = TALL + 4 - CRACK;
/** The thin stem is too slim for the stand-in slabs: a round core joins the beads. */
const ROD = Math.max(...HEAD.flatMap((s) => (s.kind === "spin" ? s.profile.map(([r]) => r) : [])));
const HEAD_LIES: Solid[] = [
  ...lying(HEAD, HEAD_TALL),
...[[0.8, 1.6], [1.6, 0.8]].map(([y, r]): Solid => ({ kind: "slab", thick: y * 2, outline: [[0.2 - HEAD_TALL / 2, ROD - r], [6.5 - HEAD_TALL / 2, ROD - r], [6.5 - HEAD_TALL / 2, ROD + r], [0.2 - HEAD_TALL / 2, ROD + r]] })),
];

const TRIO = (["pawn", "bishop", "queen"] as const).map((name, i) => ({ name, x: -19 + i * 19, solids: piece(name, 42, 16), color: [PLASTIC.violet, PLASTIC.mint, PLASTIC.gold][i] }));
const TRIO_IN: Cast = Object.fromEntries(TRIO.map(({ name, x, solids, color }) => [name, [solids, { color, at: [x, 0, 0] }]]));
const PARTS = [{ id: "foot", from: 0, to: 12 }, { id: "neck", from: 12, to: 25 }, { id: "head", from: 25, to: 43 }] as const;

interface Art {
  blink: boolean;
  /** 0 = not yet, 1 = the hand comes, 2 = it has pushed. */
  push: number;
  sign: string;
  cracked: boolean;
  /** Parts named so far. */
  part: number;
}
type Shot = Take<Art>;

const only = (id: string, solids: Solid[], color: string): Cast => ({ [id]: [solids, { color }] });

async function shove({ show, wait }: Shot) {
  show({ push: 1 });
  await wait(330);
  tourSfx.bonk();
  show({ push: 2 });
}

const FILM: FilmPlan<Art> = {
  art: { blink: false, push: 0, sign: "", cracked: false, part: 0 },
  scenes: {
    wide: async ({ v, cast, loop, wait, show }) => {
      cast(ROW_IN);
      void v.lookAt("front", 500);
      await wait(1500);
      await loop(async (n) => {
        show({ blink: true });
        const { name } = ROW[n % ROW.length];
        v.hop(name);
        tourSfx.tick(n % 2 === 0);
        await wait(700);
        show({ blink: false });
        await wait(260);
      });
    },
    tip: ({ v, cast }) => {
      cast(only("tippy", TIPPY, PLASTIC.coral));
      void v.lookAt("front", 400);
    },
    wide2: ({ v, cast }) => {
      cast(only("good", GOOD, PLASTIC.violet));
      void v.lookAt("front", 400);
    },
    neck: async ({ v, cast, wait, show, tween, still }) => {
      cast(only("slim", SLIM, PLASTIC.mint));
      void v.lookAt("front", 400);
      await wait(700);
      show({ sign: T.nice });
      await wait(1500);
      show({ sign: "" });
      v.removeModel("slim");
      v.setModel("stump", STUMP, { color: PLASTIC.mint });
      v.setModel("top", HEAD, { color: PLASTIC.mint, at: [0, 0, CRACK] });
      show({ push: 1 });
      await wait(600);
      if (!still) await tween(420, (t) => void v.moveModel("top", [Math.sin(t * Math.PI * 5) * 0.5, 0, CRACK], 0));
      flatSound.snap();
      show({ cracked: true, push: 2, sign: T.snap });
      const lies: [number, number, number] = [18, -4, 0];
      void v.moveModel("top", lies, 560);
      await v.tipModel("top", "right", HEAD_LIES, { color: PLASTIC.mint, at: lies }, 640);
      tourSfx.place();
    },
    head: async ({ v, cast, loop, wait, show }) => {
      cast(TRIO_IN);
      void v.lookAt("front", 400);
      await wait(1200);
      for (const part of [1, 2, 3]) {
        show({ part });
        tourSfx.star(part);
        await wait(1050);
      }
      show({ part: 4 });
      await loop(async (n) => {
        v.hop(TRIO[n % 3].name);
        await wait(900);
      });
    },
  },
  after: {
    tip: async (take) => {
      await shove(take);
      await take.v.tipModel("tippy", "right", TIPPY_LIES, { color: PLASTIC.coral }, 720);
      flatSound.clunk();
      take.v.shake("tippy");
      take.show({ sign: T.over });
    },
    wide2: async (take) => {
      await shove(take);
      take.v.shake("good");
      await take.wait(470);
      take.v.shake("good");
      await take.wait(420);
      take.show({ sign: T.stands, blink: true });
      take.v.celebrate();
    },
  },
};

/** The piece is pushed with a tap or a swipe; the hand does the rest. */
function Push({ film, box, foot }: { film: Film<Art>; box: StageBox; foot: number }) {
  const { art, did, beatId } = film;
  const at = (x: number, z: number) => box.at([x, 0, z], "front");
  const wide = beatId === "wide2";
  return (
    <>
      {!did && <button type="button" className="pl-lt-all" aria-label={T.push} onPointerDown={() => film.onDid()} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") film.onDid(); }} data-testid="film-push" />}
      {!did && <Pin at={at(-17, 33)}><Swipe way="right" /></Pin>}
      {did && <Pin at={at(-20, 33)} className={`pl-lt-shove ${art.push === 1 ? "is-in" : ""}`}><Hand className="is-from-left" /></Pin>}
      <Sheet size={box}><Span from={at(-foot, -3)} to={at(foot, -3)} tone={wide ? "yes" : "amber"} /></Sheet>
      <Pin at={at(0, -5)} hold="head"><Tag tone={wide ? "yes" : "amber"}>{wide ? T.wide : T.tiny}</Tag></Pin>
      {art.sign && <span className="pl-lt-high"><Tag tone="gold">{art.sign}</Tag></span>}
    </>
  );
}

function Drawn({ film, box }: { film: Film<Art>; box: StageBox }) {
  const { art, beatId } = film;
  const at = (x: number, z: number) => box.at([x, 0, z], "front");
  if (beatId === "wide") {
    return (
      <Sheet size={box}>
        {ROW.map(({ name, x }) => {
          const { x: cx, y: cy, k } = at(x, 1.4);
          return <ellipse key={name} className={`pl-lt-halo ${art.blink ? "is-on" : ""}`} cx={cx} cy={cy} rx={k * (FOOT / 2 + 1.6)} ry={k * 3.3} />;
        })}
      </Sheet>
    );
  }
  if (beatId === "tip" || beatId === "wide2") return <Push film={film} box={box} foot={beatId === "tip" ? radiusAt(TIPPY, 1) : WIDE / 2} />;
  if (beatId === "neck") {
    const crack = at(0, CRACK);
    return (
      <>
        {art.push === 1 && <Pin at={at(2, TALL + 4)} hold="foot"><span className="pl-lt-press"><Finger /></span></Pin>}
        {art.cracked && <Sheet size={box}><path className="pl-lt-crack" d={`M${crack.x - 42} ${crack.y - 8}l20 10 8-14 12 20 12-16 10 12 22-8`} /></Sheet>}
        {art.sign && <span className="pl-lt-high"><Tag key={art.sign} tone={art.cracked ? "amber" : "gold"}>{art.sign}</Tag></span>}
      </>
    );
  }
  const [left, right] = [at(-31, 0).x, at(31, 0).x];
  return (
    <>
      <Sheet size={box} className="is-under">
        {PARTS.slice(0, art.part).map(({ id, from, to }) => <rect key={id} className={`pl-lt-band is-${id}`} x={left} y={at(0, to).y} width={right - left} height={at(0, from).y - at(0, to).y - 3} rx="12" />)}
      </Sheet>
      {PARTS.slice(0, art.part).map(({ id, from, to }) => <Pin key={id} at={{ ...at(0, (from + to) / 2), x: at(-9.5, 0).x }}><span className={`pl-lt-part is-${id}`}>{T[id]}</span></Pin>)}
      {art.part > 3 && TRIO.map(({ name, x }, i) => <Pin key={name} at={at(x, 45)} hold="foot"><Tag tone="gold">{T.names[i]}</Tag></Pin>)}
    </>
  );
}

export function Profile(props: ShowStageProps) {
  const film = useFilm(props, FILM);
  return <StageCanvas film={film} options={OPTIONS} label={T.view}>{(box) => <Drawn film={film} box={box} />}</StageCanvas>;
}
