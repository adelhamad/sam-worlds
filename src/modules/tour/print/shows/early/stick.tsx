// "Stick to the Plate": the first layer, corners that curl on a cold plate,
// and a nozzle at just the right height.
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import type { Solid } from "../../../../../engine/print/types";
import { FILMS1 } from "../../../../../strings/print/films1";
import type { ShowStageProps } from "../../../show/types";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type PrintViewHandle, type ViewOptions } from "../../three/api";
import { HeatWaves, Mark, Pin, Tag } from "../kit/art";
import { Slide } from "../kit/Slide";
import { piece } from "../kit/solids";
import { StageCanvas } from "../kit/StageCanvas";
import { useFilm, type FilmPlan } from "../kit/useFilm";
import { Flakes, SquishView, type Gap } from "./doctorArt";
import type { Spot3 } from "./noodles";
import "./dial.css";

const T = FILMS1.stick;
const VIEW: ViewOptions = { frame: 24, focus: 9, orbit: false };
const INK = PLASTIC.coral;

/** Back and forth: the way a first layer goes down. */
function rows(w: number, d: number, step: number): Spot3[] {
  const out: Spot3[] = [];
  for (let y = -d / 2, i = 0; y <= d / 2 + 0.01; y += step, i++) out.push([i % 2 ? w / 2 : -w / 2, y, 0], [i % 2 ? -w / 2 : w / 2, y, 0]);
  return out;
}
const FIRST = rows(23, 17, 1.35);
const PAD: Solid[] = [{ kind: "box", at: [0, 0, 0], size: [24.4, 18.6, 1.1] }];
const PAD_HIGH = 1.1;
/** The same model, standing on the first layer. */
function raised(solid: Solid): Solid {
  if (solid.kind === "arc") return { ...solid, z: solid.z + PAD_HIGH };
  return solid.kind === "spin" ? { ...solid, at: [solid.at?.[0] ?? 0, solid.at?.[1] ?? 0, (solid.at?.[2] ?? 0) + PAD_HIGH] } : solid;
}
const ROOK = piece("rook", 26, 17).map(raised);
/** Too high: the line falls in loops. */
const LOOSE: Spot3[] = Array.from({ length: 130 }, (_, i): Spot3 => {
  const a = i * 0.52;
  return [-15 + i * 0.225 + Math.cos(a) * 2.6, Math.sin(a) * 2.9 + Math.sin(i * 0.11) * 2.5, 0.5 + (Math.sin(a * 0.5) + 1) * 0.9];
});

const HALF = 14;
const HIGH = 8;
/** A flat box whose ends bend up: 0 = flat, 1 = badly curled. */
function curled(much: number): Solid[] {
  const at = (x: number) => 7 * much * Math.abs(x / HALF) ** 3;
  const xs = Array.from({ length: 21 }, (_, i) => -HALF + (i * HALF) / 10);
  return [{ kind: "slab", thick: 17, outline: [...xs.map((x): [number, number] => [x, at(x)]), ...xs.reverse().map((x): [number, number] => [x, at(x) * 0.94 + HIGH])] }];
}
const CURLS = Array.from({ length: 21 }, (_, i) => curled(i / 20));
const curlOf = (much: number) => CURLS[Math.round(Math.min(1, Math.max(0, much)) * 20)];
const putBox = (v: PrintViewHandle, much: number) => v.setModel("box", curlOf(much), { color: INK, layer: 1 });
/** How much it curls on a plate this warm. */
const curlAt = (temp: number) => Math.min(1, Math.max(0, (57 - temp) / 32));

interface Art {
  temp: number;
  gap: Gap;
  note: boolean;
}

const FILM: FilmPlan<Art> = {
  art: { temp: 20, gap: 2, note: false },
  scenes: {
    first: async ({ v, cast, wait, loop, show, still }) => {
      void v.lookAt("close", 0);
      await loop(async () => {
        cast({});
        show({ note: false });
        void v.lookAt("close", 500);
        await v.setNozzle([FIRST[0][0], FIRST[0][1], 0.4], 0);
        flatSound.motor(3);
        await v.drawLine("first", FIRST, 3000, PLASTIC.gold);
        show({ note: true });
        tourSfx.match();
        await wait(900);
        // Everything else stands on it.
        v.clearLines();
        v.setModel("pad", PAD, { color: PLASTIC.gold, layer: 0 });
        v.setModel("rook", ROOK, { color: INK });
        v.setCut(PAD_HIGH);
        void v.lookAt("hero", 900);
        flatSound.motor(3);
        await v.printTo(27.2, 3200);
        v.setCut(null);
        await v.setNozzle(null);
        if (!still) v.hop("rook");
        await wait(2000);
      });
    },
    curl: async ({ v, cast, tween, wait, loop, still }) => {
      cast({ box: [CURLS[0], { color: INK }] });
      void v.lookAt("hero", 600);
      await loop(async () => {
        putBox(v, 0);
        await wait(900);
        tourSfx.nudge();
        let shown = -1;
        await tween(2200, (t) => {
          const step = Math.round(t * 20);
          if (step !== shown) putBox(v, step / 20);
          shown = step;
        });
        if (still) return;
        for (let i = 0; i < 3; i++) {
          v.shake("box");
          await wait(700);
        }
      });
    },
    warm: ({ v, cast, show }) => { cast({ box: [CURLS[20], { color: INK }] }); show({ temp: 20 }); void v.lookAt("hero", 500); },
    gap: async ({ v, cast, loop, wait }) => {
      cast({});
      void v.lookAt("hero", 700);
      await loop(async () => {
        v.clearLines();
        await v.setNozzle([-15, 0, 7], 300);
        flatSound.motor(3);
        void v.setNozzle([15, 0, 7], 3400);
        await v.drawLine("loose", LOOSE, 3400, INK);
        await wait(1300);
      });
    },
    just: ({ v, cast, show }) => { cast({}); show({ gap: 2 }); void v.lookAt("hero", 400); },
  },
  after: {
    warm: async ({ v, wait }) => {
      putBox(v, 0);
      v.celebrate();
      await wait(350);
      v.shake("box");
    },
    just: async ({ v }) => {
      tourSfx.star(2);
      await v.setNozzle([FIRST[0][0], FIRST[0][1], 0.4], 200);
      flatSound.motor(2);
      await v.drawLine("neat", FIRST, 2600, INK);
      await v.setNozzle(null);
      v.celebrate();
    },
  },
};

export function StickStage(props: ShowStageProps) {
  const film = useFilm(props, FILM);
  const { beatId, art, did, onDid } = film;
  const warm = (temp: number) => {
    film.show({ temp });
    if (film.view) putBox(film.view, curlAt(temp));
    if (temp >= 60) onDid();
  };
  const lift = (gap: number) => {
    film.show({ gap: gap as Gap });
    flatSound.knob();
  };
  const dock = beatId === "warm" && (
    <Slide value={art.temp} min={20} max={60} step={2} label={T.slide} onChange={warm} disabled={did} thumb={art.temp} paint="linear-gradient(90deg, #6ea8ff, #ffb13d)" />
  );
  const adjusting = beatId === "just" && !did;
  return (
    <StageCanvas film={film} options={VIEW} label={T.label} dock={dock} hasDock dim={adjusting ? "dark" : "none"}>
      {({ at }) => (
        <>
          {beatId === "first" && art.note && <Pin at={at([0, 0, 0])} dy={at([0, 0, 0]).k * 13}><Tag tone="gold">{T.first}</Tag></Pin>}
          {beatId === "curl" && (
            <>
              <Pin at={at([-4, -16, 0])} dy={20}><Flakes /></Pin>
              <span className="pl-top-tag"><Tag tone="cold">{T.cold}</Tag></span>
            </>
          )}
          {beatId === "warm" && <Pin at={at([0, -15, 0])} dy={16}><HeatWaves power={(art.temp - 20) / 40} /></Pin>}
          {beatId === "gap" && <SquishView gap={2} />}
          {adjusting && (
            <>
              <SquishView gap={art.gap} big />
              <div className="pl-side"><Slide upright value={art.gap} min={0} max={2} label={T.height} onChange={lift} onDrop={(gap) => { if (gap === 1) onDid(); }} paint="var(--t-go-deep)" /></div>
              {art.gap === 0 && <span className="pl-top-tag"><Mark kind="no" /></span>}
            </>
          )}
          {beatId === "just" && did && <SquishView gap={1} won />}
        </>
      )}
    </StageCanvas>
  );
}
