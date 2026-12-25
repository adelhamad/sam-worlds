// Film "shadows": lamps shine on a mug and throw its three shadows on the
// walls; a square shadow turns out to be a can; then the child turns the mug
// until its shadow is the one on the card. The room is drawn BEHIND the 3D
// picture and follows its camera.
import { useMemo, type PointerEvent } from "react";
import { tourSfx } from "../../../../../engine/feedback/tourSfx";
import { FILMS2 } from "../../../../../strings/print/films2";
import type { ShowStageProps } from "../../../show/types";
import { flatSound } from "../../art2d/flatSound";
import { PLASTIC, type ViewOptions } from "../../three/api";
import { Mark, Pin, Tag } from "../kit/art";
import { StageCanvas } from "../kit/StageCanvas";
import type { Cast } from "../kit/take";
import { useFilm, type Film, type FilmPlan } from "../kit/useFilm";
import { Swipe } from "./bits";
import { aimer, degrees, degreesFrom, useOrbit, type Aim, type Pose } from "./orbit";
import { BIG_MUG, CAN, LAMP_AT, LIFT, lightPaths, mugShadow, MUG, NAME_AT, wallPaths, type Lamp } from "./shadowRoom";
import { useSize } from "./tools";

const T = FILMS2.shadows;
const OPTIONS: ViewOptions = { frame: 38, focus: 21, set: "none", orbit: true };
const LAMPS: Lamp[] = ["front", "side", "top"];

const MUG_IN: Cast = { mug: [MUG, { color: PLASTIC.coral, at: [0, 0, LIFT] }] };
const MUG_ALONE: Cast = { mug: [BIG_MUG, { color: PLASTIC.coral, at: [-4, 0, 10] }] };
const CAN_UP: Cast = { can: [CAN, { color: PLASTIC.mint, at: [0, 0, 120] }] };

interface Art {
  on: Lamp[];
  walls: Lamp[];
  thing: "mug" | "can";
  sign: "" | "ask" | "both";
}

const FILM: FilmPlan<Art> = {
  art: { on: [], walls: LAMPS, thing: "mug", sign: "" },
  scenes: {
    lamp: async ({ v, cast, wait, show, loop }) => {
      cast(MUG_IN);
      void v.lookAt("hero", 600);
      await wait(1300);
      flatSound.knob();
      show({ on: ["front"] });
      await wait(600);
      await loop(async () => {
        v.hop("mug");
        await wait(2400);
      });
    },
    three: ({ v, cast, show }) => {
      cast(MUG_IN);
      show({ on: ["front"] });
      void v.lookAt("hero", 500);
    },
    trick: async ({ v, cast, wait, show }) => {
      cast({});
      show({ walls: ["front", "top"], thing: "can" });
      await v.lookAt("front", 700);
      flatSound.knob();
      show({ on: ["front"] });
      await wait(1300);
      show({ sign: "ask" });
    },
    surprise: async ({ v, cast, wait, show, still }) => {
      cast(CAN_UP);
      show({ walls: ["front", "top"], thing: "can", on: ["front"], sign: "ask" });
      await v.lookAt("front", 0);
      await wait(500);
      await v.moveModel("can", [0, 0, LIFT], 650);
      tourSfx.place();
      if (!still) v.shake("can");
      await wait(1100);
      show({ walls: LAMPS, sign: "" });
      await v.lookAt("hero", 1100);
      flatSound.knob();
      show({ on: ["front", "top"], sign: "both" });
      v.celebrate();
    },
    all: async ({ v, cast, show }) => {
      cast(MUG_ALONE);
      show({ walls: [] });
      await v.lookAt("side", 700);
    },
  },
  after: {
    three: async ({ v, show, wait }) => {
      show({ on: LAMPS });
      await wait(250);
      v.hop("mug");
      v.celebrate();
    },
    all: async ({ v, show }) => {
      show({ walls: [] });
      await v.lookAt("front", 420);
      // The finger may still have been turning it: bring it back once more.
      await v.lookAt("front", 260);
      tourSfx.star(3);
      v.hop("mug");
      v.celebrate();
    },
  },
};

const WALL: Record<Lamp, string> = { front: "is-back", side: "is-side", top: "is-floor" };

function Room({ art, aim, w, h }: { art: Art; aim: Aim; w: number; h: number }) {
  const walls = wallPaths(aim);
  return (
    <svg className="pl-lt-room" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      {(["top", "side", "front"] as Lamp[]).map((lamp) => (
        <path key={lamp} d={walls[lamp]} className={`is-wall ${WALL[lamp]}`} style={{ opacity: art.walls.includes(lamp) ? 1 : 0 }} />
      ))}
      {art.on.map((lamp) => {
        const { lit, beam, shade } = lightPaths(lamp, art.thing, aim);
        return (
          <g key={lamp} className="is-light">
            <path className="is-beam" d={beam} />
            <path className="is-lit" d={lit} />
            {shade.map((d, i) => <path key={i} className="is-shade" d={d} />)}
          </g>
        );
      })}
    </svg>
  );
}

/** A lamp on its arm; `turn` = where it shines (0 = down). */
function LampArt({ on, turn }: { on: boolean; turn: number }) {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true">
      <g transform={`rotate(${turn} 40 40)`}>
        <circle cx="40" cy="54" r="11" fill={on ? "#fff6cf" : "#7f8fc4"} />
        {on && <circle cx="40" cy="56" r="18" fill="#ffe08a" opacity="0.5" />}
        <path d="M28 20h24l12 30c-14 7-34 7-48 0z" fill={on ? "#ffc34d" : "#6376b8"} stroke="#22315f" strokeWidth="4" strokeLinejoin="round" />
        <rect x="30" y="9" width="20" height="13" rx="5" fill="#d5ddf6" stroke="#22315f" strokeWidth="4" />
        <path d="M31 29l-5 15" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
      </g>
    </svg>
  );
}

const TURNS: Record<Lamp, number> = { front: -145, side: 80, top: 0 };

function Lamps({ film, aim }: { film: Film<Art>; aim: Aim }) {
  const { art, beatId, did } = film;
  const live = beatId === "three" && !did;
  const shown = live || did && beatId === "three" ? LAMPS : art.on;
  const press = (lamp: Lamp) => {
    if (art.on.includes(lamp)) return;
    flatSound.knob();
    const on = [...art.on, lamp];
    film.show({ on });
    if (on.length === 3) film.onDid();
  };
  return (
    <>
      {shown.map((lamp) => {
        const { x, y } = aim(LAMP_AT[lamp]);
        const on = art.on.includes(lamp);
        return (
          <button
            key={lamp} type="button" className={`pl-lt-lamp ${on ? "is-on" : ""}`} style={{ left: x, top: y }} disabled={!live} aria-pressed={on}
            aria-label={T.lamps[lamp]} onClick={() => press(lamp)} data-testid={`film-lamp-${lamp}`}
          >
            <LampArt on={on} turn={TURNS[lamp]} />
          </button>
        );
      })}
      {art.on.map((lamp) => {
        const at = aim(NAME_AT[lamp]);
        return <Pin key={lamp} at={{ ...at, x: Math.max(48, at.x) }}><Tag tone="gold">{T.walls[lamp]}</Tag></Pin>;
      })}
    </>
  );
}

function Cards({ pose, did }: { pose: Pose; did: boolean }) {
  const card = (cls: string, name: string, paths: string[]) => (
    <span className={`pl-lt-card ${cls}`}>
      <svg viewBox="-18 -14 36 28" aria-hidden="true">{paths.map((d, i) => <path key={i} d={d} />)}</svg>{name}
    </span>
  );
  return (
    <span className="pl-lt-cards">
      {card("is-goal", T.match, mugShadow(0, 6 * Math.PI / 180))}
      {card(did ? "is-same" : "", T.mine, did ? mugShadow(0, 6 * Math.PI / 180) : mugShadow(pose.turn, pose.lift))}
    </span>
  );
}

function Drawn({ film, pose, aim }: { film: Film<Art>; pose: Pose; aim: Aim }) {
  const { beatId, did, art } = film;
  if (beatId === "all") {
    return (
      <>
        <Cards pose={pose} did={did} />
        {did ? <span className="pl-lt-shield" /> : <Pin at={aim([0, 0, 9])} hold="head"><Swipe /></Pin>}
      </>
    );
  }
  return (
    <>
      <span className="pl-lt-shield" />
      {(beatId === "lamp" || beatId === "three") && <Lamps film={film} aim={aim} />}
      {beatId === "trick" && art.sign === "ask" && (
        <>
          <Pin at={aim([0, 25, 42])}><Tag tone="gold">{T.square}</Tag></Pin>
          <Pin at={aim([20, 25, 42])}><Mark kind="ask" /></Pin>
        </>
      )}
      {art.sign === "both" && (
        <>
          <Pin at={aim([4, 25, 43])}><Tag tone="gold">{T.fromSide}</Tag></Pin>
          <Pin at={aim([4, -23, 0])}><Tag tone="gold">{T.fromTop}</Tag></Pin>
        </>
      )}
    </>
  );
}

export function Shadows(props: ShowStageProps) {
  const { film, pose, hands } = useOrbit(useFilm(props, FILM), OPTIONS);
  const [spot, size] = useSize<HTMLDivElement>();
  const aim = useMemo(() => aimer(pose, OPTIONS.frame, size.w, size.h), [pose, size]);
  const same = degreesFrom(pose, "front") < 15 && degrees(pose.lift) < 26;
  const turned = (e: PointerEvent, hand: (e: PointerEvent) => void) => {
    hand(e);
    if (film.beatId === "all" && same && !film.did) film.onDid();
  };
  return (
    <div ref={spot} className="pl-lt" {...hands} onPointerMove={(e) => turned(e, hands.onPointerMove)} onPointerUp={(e) => turned(e, hands.onPointerUp)}>
      {size.w > 0 && <Room art={film.art} aim={aim} w={size.w} h={size.h} />}
      <StageCanvas film={film} options={OPTIONS} label={T.view}>{() => <Drawn film={film} pose={pose} aim={aim} />}</StageCanvas>
    </div>
  );
}
