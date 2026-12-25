// "The Slicer": a program lays a sheet through a model; each height gives one
// flat slice, and the slices become a long list of moves.
import { useMemo } from "react";
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import type { Solid } from "../../../../../engine/print/types";
import { FILMS1 } from "../../../../../strings/print/films1";
import type { ShowStageProps } from "../../../show/types";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type ViewOptions } from "../../three/api";
import { Tag } from "../kit/art";
import { Slide } from "../kit/Slide";
import { piece, radiusAt, slices } from "../kit/solids";
import { StageCanvas } from "../kit/StageCanvas";
import type { Cast } from "../kit/take";
import { useFilm, type FilmPlan } from "../kit/useFilm";
import { MoveList, SliceFace, SlicerScreen } from "./slicerArt";
import "./slicer.css";

const T = FILMS1.slicer;
const VIEW: ViewOptions = { frame: 33, focus: 19, orbit: false };
const TALL = 38;
const ROOK = piece("rook", TALL, 26);
const PAWN = piece("pawn", TALL, 26);
const COUNT = 8;
const PARTS = slices(ROOK, TALL, COUNT);
const LOOK = { color: PLASTIC.coral };
const BASE = 5;

const stack = (gap = 0): Cast => Object.fromEntries(PARTS.map((solids, i) => [`s${i}`, [solids, { ...LOOK, at: [0, 0, i * (TALL / COUNT + gap)] }]]));

interface Art {
  /** Height of the sheet; null = the picture has no slice. */
  z: number | null;
  screen: "ask" | "yes" | null;
  /** Widest circle seen so far. */
  best: number;
  /** He let go somewhere that is not the widest. */
  hint: boolean;
}

const FILM: FilmPlan<Art> = {
  art: { z: null, screen: null, best: 0, hint: false },
  scenes: {
    cannot: async ({ v, cast, show, wait, tween, loop }) => {
      cast({ rook: [ROOK, LOOK] });
      void v.lookAt("hero", 0);
      await loop(async () => {
        v.setCut(null);
        show({ screen: "ask", z: null });
        tourSfx.nudge();
        await wait(2100);
        await tween(700, (t) => v.setCut(TALL - (TALL - 5) * t));
        show({ screen: "yes", z: 5 });
        tourSfx.match();
        await wait(2600);
      });
    },
    meet: async ({ v, cast, tween, wait, loop }) => {
      void v.lookAt("hero", 600);
      await loop(async () => {
        cast(stack());
        await wait(400);
        flatSound.motor(2);
        let cut = 0;
        await tween(2000, (t) => {
          v.setPlane(TALL * t);
          const now = Math.min(COUNT, Math.floor(t * COUNT));
          if (now === cut) return;
          cut = now;
          flatSound.bead(cut * 2);
        });
        v.setPlane(null);
        tourSfx.flip();
        const open = (gap: number) => PARTS.forEach((_, i) => void v.moveModel(`s${i}`, [0, 0, i * (TALL / COUNT + gap)], 0));
        await tween(800, (t) => open(1.6 * t));
        await wait(1500);
        await tween(600, (t) => open(1.6 * (1 - t)));
      });
    },
    slide: ({ v, cast, show }) => {
      cast({ rook: [ROOK, LOOK], dream: [ROOK, { ghost: true, color: PLASTIC.coral }] });
      void v.lookAt("hero", 500);
      v.setPlane(3);
      v.setCut(3);
      show({ z: 3 });
    },
    guess: ({ v, cast, show }) => {
      cast({ pawn: [PAWN, { color: PLASTIC.violet }], dream: [PAWN, { ghost: true, color: PLASTIC.violet }] });
      void v.lookAt("hero", 500);
      v.setPlane(TALL - 6);
      v.setCut(TALL - 6);
      show({ z: TALL - 6 });
    },
    send: async ({ v, cast, loop, wait }) => {
      cast({ rook: [ROOK, LOOK] });
      void v.lookAt("hero", 500);
      await loop(async () => {
        v.setCut(0);
        await v.setNozzle([0, 0, 0.5], 300);
        flatSound.motor(4);
        await v.printTo(TALL, 5200);
        await v.setNozzle(null);
        v.setCut(null);
        v.hop("rook");
        await wait(1900);
      });
    },
  },
  after: {
    slide: async ({ v, wait }) => {
      v.setPlane(null);
      v.setCut(null);
      v.removeModel("dream");
      v.celebrate();
      await wait(120);
      v.hop("rook");
    },
    guess: async ({ v, wait, tween }) => {
      tourSfx.star(2);
      await wait(700);
      await tween(700, (t) => { v.setCut(BASE + (TALL - BASE) * t); v.setPlane(BASE + (TALL - BASE) * t); });
      v.setPlane(null);
      v.setCut(null);
      v.removeModel("dream");
      v.hop("pawn");
    },
  },
};

const MODEL: Record<string, Solid[]> = { cannot: ROOK, slide: ROOK, guess: PAWN };

export function SlicerStage(props: ShowStageProps) {
  const film = useFilm(props, FILM);
  const { beatId, art, did, onDid } = film;
  const guessing = beatId === "guess";
  const model = MODEL[beatId];
  const radius = useMemo(() => (model && art.z !== null ? radiusAt(model, art.z) : 0), [model, art.z]);
  const move = (z: number) => {
    film.view?.setPlane(z);
    film.view?.setCut(z);
    film.show({ z, hint: false, best: guessing ? Math.max(film.now().best, radiusAt(PAWN, z)) : 0 });
    if (Math.round(z) % 3 === 0) flatSound.bead(z / 3);
    if (beatId === "slide" && z >= TALL - 1) onDid();
  };
  const drop = (z: number) => {
    if (!guessing) return;
    if (z <= BASE) onDid();
    else film.show({ hint: true });
  };
  return (
    <StageCanvas film={film} options={VIEW} label={T.label}>
      {() => (
        <>
          {beatId === "cannot" && art.screen && <SlicerScreen says={art.screen}>{art.screen === "yes" && <SliceFace solids={ROOK} z={5} />}</SlicerScreen>}
          {(beatId === "slide" || guessing) && art.z !== null && (
            <>
              <div className={`pl-slice-card ${did && guessing ? "is-won" : ""}`}><SliceFace solids={model} z={art.z} best={guessing ? art.best : 0} violet={guessing} /></div>
              {guessing && art.hint && !did && <span className="pl-slice-hint"><Tag tone="amber">{T.bigger}</Tag></span>}
              {guessing && did && <span className="pl-slice-hint"><Tag tone="yes">{T.biggest}</Tag></span>}
              <div className="pl-side">
                <Slide
                  upright value={art.z} min={1} max={TALL} step={0.5} label={T.sheet} onChange={move} onDrop={drop} disabled={did} paint="var(--t-go-deep)"
                  thumb={<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4 31 15H9zM20 36 9 25h22z" fill="currentColor" /></svg>}
                />
              </div>
              <span className="pl-sr" aria-live="polite">{Math.round(radius * 2)} mm</span>
            </>
          )}
          {beatId === "send" && <MoveList still={film.still} label={T.moves} />}
        </>
      )}
    </StageCanvas>
  );
}
