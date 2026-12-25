// "Maker Rules": how hot the tip is, why a hand stays away, waiting for the
// plate to cool, and starting the printer together with a grown-up.
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import { FILMS1 } from "../../../../../strings/print/films1";
import type { ShowStageProps } from "../../../show/types";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type ViewOptions } from "../../three/api";
import { Hand, HeatWaves, Pin, Tag, Thermo } from "../kit/art";
import { Slide } from "../kit/Slide";
import { piece } from "../kit/solids";
import { StageCanvas } from "../kit/StageCanvas";
import type { Cast } from "../kit/take";
import { useFilm, type FilmPlan } from "../kit/useFilm";
import { Cake, HandPrint, TeamArt } from "./safetyArt";
import "./safety.css";

const T = FILMS1.safety;
const VIEW: ViewOptions = { frame: 100, set: "printer", orbit: false };
const PAWN = piece("pawn", 46, 30);
const pawn: Cast = { pawn: [PAWN, { color: PLASTIC.mint }] };
/** The plate hangs this far under the tip while it cools. */
const LOW = 52;
const TIP: [number, number, number] = [0, 0, 94];

interface Art {
  heat: number;
  hand: "away" | "near" | "back";
  temp: number;
  big: boolean;
  small: boolean;
}

const FILM: FilmPlan<Art> = {
  art: { heat: 20, hand: "away", temp: 60, big: false, small: false },
  scenes: {
    hot: async ({ v, cast, tween, show, wait }) => {
      cast({});
      v.setHeat(0);
      void v.lookAt("close", 900);
      void v.setNozzle([0, 0, 34], 800);
      await wait(700);
      await tween(2600, (t) => {
        show({ heat: 20 + 190 * t });
        v.setHeat(t);
      });
      tourSfx.check();
    },
    never: async ({ v, cast, wait, loop, show, tween, still }) => {
      cast({});
      void v.lookAt("close", 600);
      void v.setNozzle([0, 0, 34], 500);
      if (still) {
        v.setHeat(1);
        show({ hand: "back" });
        return;
      }
      await loop(async () => {
        v.setHeat(0.06);
        show({ hand: "away" });
        await wait(1300);
        show({ hand: "near" });
        await wait(850);
        // Not asleep at all: it glows, and the hand jumps back.
        show({ hand: "back" });
        tourSfx.check();
        await tween(200, (t) => v.setHeat(0.06 + 0.94 * t));
        await wait(2400);
      });
    },
    bed: ({ v, cast }) => {
      cast(pawn);
      v.setHeat(0.1);
      void v.lookAt("hero", 800);
      void v.setNozzle([-34, 34, LOW], 700);
      v.glow("bed");
    },
    team: ({ v, cast }) => { cast(pawn); v.setHeat(0); void v.lookAt("hero", 0); },
    ok: ({ v, cast }) => {
      cast(pawn);
      v.setCut(0);
      v.setHeat(0.2);
      void v.lookAt("hero", 600);
      void v.setNozzle([0, 0, 1], 700);
    },
  },
  after: {
    bed: async ({ v, wait, loop }) => {
      v.glow(null);
      v.shake("pawn");
      await wait(420);
      flatSound.snap();
      v.hop("pawn");
      v.celebrate();
      await v.moveModel("pawn", [0, 0, 18], 600);
      await loop(async () => {
        await v.moveModel("pawn", [0, 0, 22], 700);
        await v.moveModel("pawn", [0, 0, 18], 700);
      });
    },
    ok: async ({ v, wait }) => {
      tourSfx.run();
      v.setHeat(1);
      await wait(350);
      flatSound.motor(5);
      await v.printTo(47, 5200);
      await v.setNozzle(null, 600);
      v.celebrate();
      v.hop("pawn");
    },
  },
};

export function SafetyStage(props: ShowStageProps) {
  const film = useFilm(props, FILM);
  const { beatId, art, did, onDid } = film;
  const cool = (temp: number) => {
    film.show({ temp });
    if (temp < 38) film.view?.glow(null);
    else film.view?.glow("bed");
    if (temp <= 27) onDid();
  };
  const press = (who: "big" | "small") => {
    flatSound.knob();
    film.show({ [who]: true });
    const now = film.now();
    if (now.big && now.small) onDid();
  };
  return (
    <StageCanvas film={film} options={VIEW} label={T.label} dim={beatId === "team" ? "dark" : "none"} className="pl-safe">
      {({ at }) => {
        const tip = at([TIP[0], TIP[1], TIP[2]], "close");
        const plate = at([0, 0, 94 - LOW], "hero");
        return (
          <>
            {beatId === "hot" && (
              <div className="pl-safe-heat">
                <Thermo
                  value={art.heat} min={20} max={230}
                  marks={[{ at: 180, name: <><Cake /><Tag>{T.oven}</Tag></>, on: art.heat >= 178 }, { at: 212, name: <Tag tone="hot">{T.tip}</Tag>, on: art.heat >= 207 }]}
                />
              </div>
            )}
            {beatId === "never" && (
              <>
                {art.hand === "away" && !film.still && <Pin at={tip} dx={-tip.k * 27} dy={-tip.k * 14} className="pl-safe-zzz"><b>z</b><b>z</b><b>z</b></Pin>}
                {art.hand === "back" && <Pin at={tip}><span className="pl-safe-alarm" /></Pin>}
                <span className={`pl-safe-hand is-${art.hand}`} style={{ left: tip.x, top: tip.y }}><Hand /></span>
              </>
            )}
            {beatId === "bed" && (
              <>
                <Pin at={plate} hold="foot" dy={6}><HeatWaves power={Math.max(0, (art.temp - 30) / 30)} /></Pin>
                <div className="pl-side">
                  <Slide
                    upright value={art.temp} min={20} max={64} label={T.slide} onChange={cool} disabled={did}
                    paint="linear-gradient(to top, #6ea8ff, #ffb13d 55%, #ff5a2a)" thumb={art.temp}
                    marks={[{ at: 60, name: T.hot }, { at: 25, name: T.cool, good: true }]}
                  />
                </div>
              </>
            )}
            {beatId === "team" && <TeamArt />}
            {beatId === "ok" && !did && (
              <div className="pl-safe-prints">
                <button type="button" className={`is-big ${art.big ? "is-on" : ""}`} aria-label={T.bigHand} aria-pressed={art.big} data-testid="film-hand-big" onPointerDown={() => press("big")} onClick={() => press("big")}><HandPrint /></button>
                <button type="button" className={`is-small ${art.small ? "is-on" : ""}`} aria-label={T.smallHand} aria-pressed={art.small} data-testid="film-hand-small" onPointerDown={() => press("small")} onClick={() => press("small")}><HandPrint /></button>
              </div>
            )}
          </>
        );
      }}
    </StageCanvas>
  );
}
