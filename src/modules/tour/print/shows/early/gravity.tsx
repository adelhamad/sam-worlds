// "Plastic Can't Float": a robot's arm printed into thin air turns into
// spaghetti; then the rule, in blocks.
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import type { Solid, Vox } from "../../../../../engine/print/types";
import { droopingFlat, makeVox } from "../../../../../engine/print/vox";
import { FILMS1 } from "../../../../../strings/print/films1";
import { Pogo } from "../../../../../ui/tour/Pogo";
import type { ShowStageProps } from "../../../show/types";
import { PLASTIC, type PrintViewHandle, type ViewOptions } from "../../three/api";
import { Arrow, Mark, Pin } from "../kit/art";
import { HoldPrint } from "../kit/HoldPrint";
import { StageCanvas } from "../kit/StageCanvas";
import type { Cast, Take } from "../kit/take";
import { useFilm, type Film, type FilmPlan } from "../kit/useFilm";
import { noodle, partOf } from "./noodles";
import "./gravity.css";

const T = FILMS1.gravity;
const VIEW: ViewOptions = { frame: 29, focus: 17, orbit: false };

// ------------------------------------------------------------------ the robot

const box = (x: number, z: number, w: number, d: number, h: number, y = 0): Solid => ({ kind: "box", at: [x, y, z], size: [w, d, h] });
const ROBOT: Solid[] = [
  box(-4.5, 0, 6.5, 9, 9), box(4.5, 0, 6.5, 9, 9), box(0, 8.9, 18, 11, 13), box(-11.4, 0, 4.6, 6, 20.5), box(0, 21.8, 7, 6, 2.5),
  box(0, 24.2, 15, 11, 10), box(0, 34, 2, 2, 2.5), { kind: "ball", at: [0, 0, 37.4], r: 1.8 },
];
const EYES: Solid[] = [-3.4, 3.4].map((x) => ({ kind: "ball", at: [x, -5.2, 30], r: 2.2 }));
const FACE: Solid[] = [...[-3, 3.8].map((x): Solid => ({ kind: "ball", at: [x, -6.8, 30], r: 1.1 })), box(0, 25.8, 7, 1, 1.4, -5.7)];
const HIGH = 39;
const ARM_Z = 16;
const ARM: Solid[] = [box(17, ARM_Z, 17, 6, 5)];
const DREAM = { ghost: true, color: PLASTIC.sky } as const;
const LOOK = { color: PLASTIC.sky } as const;
const BODY: Cast = { robot: [ROBOT, LOOK], eyes: [EYES, { color: PLASTIC.white, layer: 0 }], face: [FACE, { color: PLASTIC.night, layer: 0 }] };
const NOODLES = [11, 13.5, 16, 18.5, 21, 23.5].map((x, i) => noodle(i + 3, [x, (i % 3) - 1, ARM_Z + 1 + (i % 2)], 8));
const LOOSE = Array.from({ length: 5 }, (_, i) => noodle(i + 40, [13 + i * 2.5, i - 2, 3 + i], 11));

function growNoodles(v: PrintViewHandle, part: number) {
  // They start when the print reaches the arm.
  const since = (part * HIGH - ARM_Z) / (HIGH - ARM_Z);
  NOODLES.forEach((line, i) => {
    const p = since * 2 - i * 0.18;
    if (p > 0) void v.drawLine(`n${i}`, partOf(line, p), 0, PLASTIC.sky);
  });
}

// ----------------------------------------------------------------- the blocks

const CELL = 8;
const flat = (w: number, h: number, has: (x: number, z: number) => boolean): Solid[] => [{ kind: "vox", cell: CELL, vox: makeVox([w, 1, h], (x, _y, z) => has(x, z)) as Vox }];
const ONE = flat(1, 1, () => true);
const OK = { color: PLASTIC.mint };
const LONE = { color: PLASTIC.amber };
/** Middle of a block of a picture `w` blocks wide. */
const spot = (w: number, x: number, z: number): [number, number, number] => [(x + 0.5 - w / 2) * CELL, 0, z * CELL];

const RULE = flat(5, 3, (x, z) => (z < 2 ? x === 1 || x === 2 : x <= 2 && x > 0));
const RULE_HELD: Array<[number, number]> = [[1, 0], [2, 0], [1, 1], [2, 1], [1, 2], [2, 2]];
const SLOPE: Array<Array<[number, number]>> = [[[0, 0], [1, 0]], [[1, 1], [2, 1]], [[2, 2], [3, 2]], [[3, 3], [4, 3]]];

const QUIZ_W = 5;
const QUIZ = ["00100", "01100", "01111", "01000"].join("");
const QUIZ_CELLS = [...QUIZ].flatMap((on, i) => (on === "1" ? [i] : []));
const DROOPS = droopingFlat(QUIZ_W, QUIZ)[0];
const quizSpot = (i: number) => spot(QUIZ_W, i % QUIZ_W, Math.floor(i / QUIZ_W));

interface Art {
  shown: number;
  /** Block he tapped that does have help (its index). */
  held: number | null;
}

async function fallDown({ v, wait }: Take<Art>, id: string, from: [number, number, number]) {
  v.shake(id);
  await wait(480);
  await v.moveModel(id, [from[0] + 2, from[1], 0], 330);
  tourSfx.bonk();
  v.shake(id);
}

const FILM: FilmPlan<Art> = {
  art: { shown: 0, held: null },
  scenes: {
    arm: async ({ v, cast }) => {
      cast({ ...BODY, arm: [ARM, DREAM] });
      v.setCut(0);
      void v.lookAt("hero", 0);
      await v.setNozzle([0, 0, 0.5], 0);
    },
    spaghetti: async ({ v, cast, loop, wait }) => {
      cast(BODY);
      growNoodles(v, 1);
      void v.lookAt("hero", 400);
      LOOSE.forEach((line, i) => void v.drawLine(`m${i}`, line, 500 + i * 160, PLASTIC.sky));
      tourSfx.bonk();
      await loop(async () => {
        await wait(1500);
        Object.keys(BODY).forEach((id) => v.hop(id));
      });
    },
    rule: async (take) => {
      const { v, cast, loop, wait, show } = take;
      const from = spot(5, 4, 2);
      cast({ wall: [RULE, OK] });
      void v.lookAt("front", 600);
      await wait(500);
      await loop(async () => {
        show({ shown: 0 });
        v.setModel("lone", ONE, { ...LONE, at: from });
        for (let i = 1; i <= RULE_HELD.length; i++) {
          show({ shown: i });
          tourSfx.step(i);
          await wait(190);
        }
        await wait(500);
        show({ shown: 9 });
        await fallDown(take, "lone", from);
        await wait(2200);
      });
    },
    slope: async ({ v, cast, loop, wait, show }) => {
      void v.lookAt("front", 400);
      await loop(async () => {
        cast({});
        show({ shown: 0 });
        await wait(350);
        for (const [z, row] of SLOPE.entries()) {
          await Promise.all(row.map(([x]) => {
            const at = spot(5, x, z);
            v.setModel(`b${x}.${z}`, ONE, { color: z % 2 ? PLASTIC.mint : PLASTIC.sky, at: [at[0], at[1], at[2] + 12] });
            return v.moveModel(`b${x}.${z}`, at, 260);
          }));
          tourSfx.place();
          show({ shown: z + 1 });
          await wait(520);
        }
        SLOPE.flat().forEach(([x, z]) => v.hop(`b${x}.${z}`));
        await wait(2600);
      });
    },
    find: ({ v, cast }) => {
      cast(Object.fromEntries(QUIZ_CELLS.map((i) => [`q${i}`, [ONE, { color: PLASTIC.sky, at: quizSpot(i) }]])));
      void v.lookAt("front", 400);
    },
  },
  after: {
    arm: ({ v }) => {
      Object.keys(BODY).forEach((id) => v.hop(id));
      void v.setNozzle(null);
    },
    find: async (take) => {
      const { v, wait, show } = take;
      show({ held: null });
      const at = quizSpot(DROOPS);
      v.setModel(`q${DROOPS}`, ONE, { ...LONE, at });
      v.shake(`q${DROOPS}`);
      await wait(450);
      v.removeModel(`q${DROOPS}`);
      // It melts into noodles.
      tourSfx.bonk();
      await Promise.all([0, 1, 2, 3].map((i) => v.drawLine(`z${i}`, noodle(i + 70, [at[0] - 3 + i * 2, 0, at[2] + 3], 6), 520 + i * 90, PLASTIC.amber)));
      v.celebrate();
    },
  },
};

function tapBlock(film: Film<Art>, i: number) {
  if (film.did) return;
  if (i === DROOPS) {
    film.onDid();
    return;
  }
  film.view?.hop(`q${i}`);
  tourSfx.nudge();
  film.show({ held: i });
}

/** From which side does the help come? Straight below, or one step aside. */
function helpOf(i: number): number {
  const has = (k: number) => QUIZ[k] === "1";
  const col = i % QUIZ_W;
  if (i < QUIZ_W || has(i - QUIZ_W)) return 90;
  return col > 0 && has(i - QUIZ_W - 1) ? 135 : 45;
}

export function GravityStage(props: ShowStageProps) {
  const film = useFilm(props, FILM);
  const { beatId, art, did, view } = film;
  return (
    <StageCanvas film={film} options={VIEW} label={T.label}>
      {({ w, h, at }) => {
        const front = ([x, , z]: [number, number, number]) => at([x, -CELL / 2, z + CELL / 2], "front");
        return (
          <>
            {beatId === "arm" && <HoldPrint view={view} to={HIGH} ms={6500} label={FILMS1.hold} onGrow={(part) => { if (view) growNoodles(view, part); }} onDone={film.onDid} />}
            {beatId === "spaghetti" && (
              <div className="pl-noodle-pogo" style={{ width: Math.min(w, h) * 0.4 }}>
                <Pogo mood="oops" size={Math.min(w, h) * 0.4} />
                <svg viewBox="0 0 150 90" aria-hidden="true">
                  {["M22 40c20-34 84-36 104-2 8 14-6 26-10 12s18-18 24 6", "M30 34c10-26 60-34 84-10 12 12 4 32 14 46", "M40 26c-22 6-34 24-28 44 2 8 12 6 10-2"].map((d) => (
                    <g key={d} fill="none" strokeLinecap="round"><path d={d} stroke="#3f76cf" strokeWidth="13" /><path d={d} stroke="#6ea8ff" strokeWidth="9" /><path d={d} stroke="#bcd7ff" strokeWidth="2.5" transform="translate(-1 -2)" /></g>
                  ))}
                </svg>
              </div>
            )}
            {beatId === "rule" && RULE_HELD.slice(0, art.shown).map(([x, z]) => <Pin key={`${x}${z}`} at={front(spot(5, x, z))} className="pl-help"><Arrow turn={90} /></Pin>)}
            {beatId === "rule" && art.shown === 9 && <Pin at={front(spot(5, 4, 1))}><Mark kind="no" /></Pin>}
            {beatId === "slope" && SLOPE.slice(1, art.shown).map((row, i) => <Pin key={i} at={front(spot(5, row[1][0], i + 1))} className="pl-help"><Arrow turn={135} /></Pin>)}
            {beatId === "slope" && art.shown === SLOPE.length && <Pin at={front(spot(5, 1, 3))}><Mark kind="yes" /></Pin>}
            {beatId === "find" && !did && QUIZ_CELLS.map((i) => {
              const p = front(quizSpot(i));
              return <button key={i} type="button" className="pl-block-tap" style={{ left: p.x, top: p.y, width: p.k * CELL, height: p.k * CELL }} aria-label={T.block(i % QUIZ_W, Math.floor(i / QUIZ_W))} data-testid={`film-block-${i}`} onClick={() => tapBlock(film, i)} />;
            })}
            {beatId === "find" && art.held !== null && !did && <Pin key={art.held} at={front(quizSpot(art.held))} className="pl-help"><Arrow turn={helpOf(art.held)} /></Pin>}
          </>
        );
      }}
    </StageCanvas>
  );
}
