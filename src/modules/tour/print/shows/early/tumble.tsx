// "Tip It Over": a letter T and a table that print best when they do not stand
// the way we use them.
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import type { Solid } from "../../../../../engine/print/types";
import { makeVox, tumble } from "../../../../../engine/print/vox";
import { FILMS1 } from "../../../../../strings/print/films1";
import type { ShowStageProps } from "../../../show/types";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type ViewOptions } from "../../three/api";
import { Arrow, Pin, Tag } from "../kit/art";
import { post } from "../kit/solids";
import { StageCanvas } from "../kit/StageCanvas";
import type { Cast } from "../kit/take";
import { useFilm, type FilmPlan } from "../kit/useFilm";
import { Tipper, type TipArt } from "./Tipper";
import { blocks, warned } from "./warned";
import "./gravity.css";

const W = FILMS1.tumble;
const VIEW: ViewOptions = { frame: 27, focus: 12, orbit: false };

const LETTER = makeVox([5, 2, 5], (x, _y, z) => z === 4 || x === 2);
const LAID = tumble(LETTER, "back");
const CELL = 5.4;
const INK = PLASTIC.sky;
const STAND = blocks(LETTER, CELL);
const FLAT = blocks(LAID, CELL);
const FLAT_LOOK = warned(LAID, INK);

const TABLE = makeVox([4, 3, 3], (x, y, z) => z === 2 || ((x === 0 || x === 3) && (y === 0 || y === 2)));
const TABLE_CELL = 7.5;
const TABLE_ON = blocks(TABLE, TABLE_CELL);
const TABLE_LOOK = warned(TABLE, PLASTIC.coral);

// Side by side: the standing T on its posts, the lying T without any.
const LITTLE = 3.7;
const LEFT = -11.5;
const RIGHT = 11.5;
const SMALL_STAND = blocks(LETTER, LITTLE);
const SMALL_FLAT = blocks(LAID, LITTLE);
const POST: Solid[] = post(LITTLE * 4, 2);
const POSTS: Array<[number, number]> = [[-2, -0.5], [-1, 0.5], [-2, 0.5], [2, -0.5], [1, 0.5], [2, 0.5]];
const postAt = ([x, y]: [number, number]): [number, number, number] => [LEFT + x * LITTLE, y * LITTLE, 0];

interface Art extends TipArt {
  saved: boolean;
}

const FILM: FilmPlan<Art> = {
  art: { vox: null, busy: false, saved: false },
  scenes: {
    t: async ({ v, cast, loop, wait }) => {
      cast({ it: [STAND, { color: INK }] });
      void v.lookAt("hero", 0);
      await wait(1100);
      v.setModel("it", STAND, warned(LETTER, INK));
      tourSfx.nudge();
      await loop(async () => {
        v.shake("it");
        await wait(1700);
      });
    },
    tip: ({ v, cast, show }) => { cast({ it: [STAND, warned(LETTER, INK)] }); show({ vox: LETTER }); void v.lookAt("hero", 400); },
    wow: async ({ v, cast, loop, wait }) => {
      cast({ it: [FLAT, FLAT_LOOK] });
      void v.lookAt("hero", 500);
      await loop(async () => {
        v.setCut(0);
        await v.setNozzle([0, 0, 0.5], 250);
        flatSound.motor(3);
        await v.printTo(CELL * 2, 3000);
        await v.setNozzle(null);
        v.setCut(null);
        v.hop("it");
        v.celebrate();
        await wait(2300);
      });
    },
    free: async ({ v, cast, wait, show, loop }) => {
      void v.lookAt("hero", 500);
      await loop(async () => {
        const start: Cast = {
          it: [SMALL_STAND, { color: INK, at: [LEFT, 0, 0] }], good: [SMALL_FLAT, { color: INK, at: [RIGHT, 0, 0] }],
          ...Object.fromEntries(POSTS.map((p, i) => [`p${i}`, [POST, { color: PLASTIC.gold, at: postAt(p), layer: 0 }]])),
        };
        cast(start);
        show({ saved: false });
        await wait(1500);
        // The posts come out: this much plastic stays on the spool.
        for (let i = 0; i < POSTS.length; i++) {
          const [x, y] = postAt(POSTS[i]);
          void v.moveModel(`p${i}`, [x, y - 16, 0], 330).then(() => v.moveModel(`p${i}`, [-8 + i * 2.9, -19 - (i % 2) * 2.4, 0], 260));
          flatSound.snap();
          await wait(130);
        }
        await wait(300);
        await v.tipModel("it", "back", SMALL_FLAT, { color: INK, at: [LEFT, 0, 0] }, 620);
        flatSound.clunk();
        await wait(150);
        show({ saved: true });
        tourSfx.star(1);
        await wait(3200);
      });
    },
    you: ({ v, cast, show }) => { cast({ it: [TABLE_ON, TABLE_LOOK] }); show({ vox: TABLE }); void v.lookAt("hero", 400); },
  },
  after: {
    tip: ({ v }) => { v.celebrate(); v.hop("it"); },
    you: async ({ v, wait }) => {
      v.celebrate();
      v.hop("it");
      await wait(800);
      v.setCut(0);
      await v.setNozzle([0, 0, 0.5], 150);
      flatSound.motor(3);
      await v.printTo(TABLE_CELL * 3, 3200);
      await v.setNozzle(null);
      v.setCut(null);
      v.hop("it");
    },
  },
};

export function TumbleStage(props: ShowStageProps) {
  const film = useFilm(props, FILM);
  const { beatId, art, did } = film;
  const tips = beatId === "tip" || beatId === "you";
  const dock = tips && !did && <Tipper film={film} cell={beatId === "tip" ? CELL : TABLE_CELL} color={beatId === "tip" ? INK : PLASTIC.coral} />;
  return (
    <StageCanvas film={film} options={VIEW} label={W.label} dock={dock} hasDock>
      {({ at }) => (
        <>
          {beatId === "t" && [-2, 2].map((x) => <Pin key={x} at={at([x * CELL, -CELL, CELL * 2.6])} className="pl-tumble-down"><Arrow turn={90} /></Pin>)}
          {beatId === "free" && art.saved && <Pin at={at([0, -21, 15])} hold="foot"><Tag tone="gold">{W.saved}</Tag></Pin>}
          {tips && did && <span className="pl-top-tag"><Tag tone="yes">{W.none}</Tag></span>}
        </>
      )}
    </StageCanvas>
  );
}
