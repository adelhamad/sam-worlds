// The show of a World Tour lesson: the new countries, met from the plane. Lift
// the window shades, fly over the map, see their shapes, find a flag again.
import { useState, type CSSProperties } from "react";
import { COUNTRIES, COUNTRY_BY_CODE } from "../../../engine/generators/geography";
import { LAND_PATH } from "../../../engine/tour/land";
import { continentOf, countryName } from "../../../engine/tour/countries";
import { speak } from "../../../engine/feedback/speech";
import { tourSfx } from "../../../engine/feedback/tourSfx";
import { useGame } from "../../../state/store";
import { SHOW } from "../../../strings/show";
import { Flag } from "../../../ui/tour/Flag";
import { usePickCard } from "../show/pickCard";
import { ShowPlayer } from "../show/ShowPlayer";
import type { OpeningProps, ShowBeat, ShowStageProps } from "../show/types";
import { lessonSound } from "./lessonSound";
import "./meetIntro.css";

const S = SHOW.tour;

function sayName(code: string): void {
  if (useGame.getState().soundOn) speak(countryName(code));
}

/** The whole world: LAND_PATH only holds the places that are not in our list of countries. */
const WORLD_PATH = [LAND_PATH, ...COUNTRIES.map((country) => country.worldPath)].join(" ");

const at = (i: number) => ({ "--i": i }) as CSSProperties;

/** Every window has a shade; behind it the clouds go by and a flag flies. */
function Windows({ codes, still, onDid }: { codes: string[]; still: boolean; onDid: () => void }) {
  const [open, setOpen] = useState<string[]>([]);
  const lift = (code: string) => {
    lessonSound.meet();
    sayName(code);
    if (open.includes(code)) return;
    const next = [...open, code];
    setOpen(next);
    if (next.length === codes.length) window.setTimeout(onDid, still ? 0 : 1100); // let the last name be heard
  };
  return (
    <div className={`mi-windows mi-${codes.length}`}>
      {codes.map((code, i) => {
        const up = open.includes(code);
        return (
          <button key={code} type="button" className={`mi-window ${up ? "is-up" : ""}`} style={at(i)} onClick={() => lift(code)} aria-label={up ? countryName(code) : S.shade(i + 1)} data-testid={`meet-window-${i}`}>
            <span className="mi-pane">
              <span className="mi-cloud" /><span className="mi-cloud is-low" />
              {up && <span className="mi-fly"><Flag code={code} /></span>}
              <span className="mi-shade" />
            </span>
            <span className="mi-name">{up ? countryName(code) : ""}</span>
          </button>
        );
      })}
    </div>
  );
}

function Plane() {
  return (
    <svg className="mi-plane-art" viewBox="-30 -22 60 44" aria-hidden="true">
      <g stroke="#16123a" strokeWidth="3" strokeLinejoin="round">
        <path d="M-4 0-14 18h7L8 2Z" fill="#e88a2d" />
        <path d="M-27-13h7l7 10h-9Z" fill="#e88a2d" />
        <path d="M-24-4C-16-9 10-9 19-6c6 2 9 4 9 7s-5 5-10 5h-34c-6 0-9-5-8-10Z" fill="#ffb454" />
        <path d="M-2-1-15-18h8L10-2Z" fill="#ffcf87" />
      </g>
      <circle cx="19" cy="-1" r="2.500" fill="#16123a" />
    </svg>
  );
}

/** The part of the world map (360×180) that holds these countries, not too close. */
function mapBox(points: number[][]): [number, number, number, number] {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const w = Math.min(360, Math.max(80, (Math.max(...xs) - Math.min(...xs)) * 1.5));
  // Taller than the world is fine: there is only more sea.
  const h = Math.max(64, (Math.max(...ys) - Math.min(...ys)) * 1.6, w * 0.85);
  const place = (list: number[], size: number, world: number) => (
    size >= world ? (world - size) / 2 : Math.min(world - size, Math.max(0, (Math.min(...list) + Math.max(...list)) / 2 - size / 2))
  );
  return [place(xs, w, 360), place(ys, h, 180), w, h];
}

/** Flag size (% of the map's width): smaller when two countries are neighbours, so no flag hides another. */
function pinSize(points: number[][], w: number): number {
  const gaps = points.flatMap(([ax, ay], i) => points.slice(i + 1).map(([bx, by]) => Math.max(Math.abs(ax - bx), 1.4 * Math.abs(ay - by))));
  return Math.min(13, Math.max(6, (Math.min(...gaps, w) / w) * 100 * 0.9));
}

/** The plane hops from country to country and drops a flag on each. */
function Flight({ codes, still }: { codes: string[]; still: boolean }) {
  const points = codes.map((code) => COUNTRY_BY_CODE.get(code)?.worldPoint ?? [180, 90]);
  const [x, y, w, h] = mapBox(points);
  const spot = ([px, py]: number[]) => ({ left: `${((px - x) / w) * 100}%`, top: `${((py - y) / h) * 100}%` });
  const steps = codes.length;
  const frames = points.map((point, i) => ({ ...spot(point), offset: (i + 0.55) / steps }));
  const fly = (el: HTMLSpanElement | null) => {
    if (!el || still || el.dataset.off) return;
    el.dataset.off = "1";
    tourSfx.whoosh();
    el.animate([{ left: "-12%", top: "90%", offset: 0 }, ...frames, { left: "112%", top: "4%", offset: 1 }], { duration: steps * 1100, easing: "ease-in-out", fill: "both" });
  };
  return (
    <div className="mi-map" style={{ aspectRatio: `${w} / ${h}`, "--map": w / h, "--pin": pinSize(points, w) } as CSSProperties}>
      <svg viewBox={`${x} ${y} ${w} ${h}`} aria-hidden="true">
        <path d={WORLD_PATH} fill="#7ccf8f" stroke="#2f6e58" strokeWidth={w / 240} />
        {codes.map((code, i) => <path key={code} className="mi-land" style={at(i)} d={COUNTRY_BY_CODE.get(code)?.worldPath} strokeWidth={w / 200} />)}
      </svg>
      {codes.map((code, i) => (
        <span key={code} className="mi-pin" style={{ ...spot(points[i]), ...at(i) }}><Flag code={code} /></span>
      ))}
      {!still && <span className="mi-plane" ref={fly}><Plane /></span>}
    </div>
  );
}

/** The outlines draw themselves, then fill. */
function Shapes({ codes }: { codes: string[] }) {
  return (
    <div className={`mi-shapes mi-${codes.length}`}>
      {codes.map((code, i) => {
        const country = COUNTRY_BY_CODE.get(code);
        if (!country?.path || country.viewBox.length !== 4) return null;
        const [x, y, w, h] = country.viewBox;
        const pad = Math.max(w, h) * 0.08;
        return (
          <figure key={code} className="mi-shape" style={at(i)}>
            <svg viewBox={`${x - pad} ${y - pad} ${w + pad * 2} ${h + pad * 2}`} aria-hidden="true">
              <path d={country.path} pathLength={1} vectorEffect="non-scaling-stroke" />
            </svg>
            <figcaption><Flag code={code} />{countryName(code)}<small>{continentOf(code)}</small></figcaption>
          </figure>
        );
      })}
    </div>
  );
}

/** The flags fell on the floor: which one is it? A tap on another says ITS name. */
function Dropped({ codes, right, onDid }: { codes: string[]; right: string; onDid: () => void }) {
  const game = usePickCard(right, onDid);
  return (
    <div className="mi-floor">
      {codes.map((code, i) => (
        <button
          key={code} type="button" className={`mi-dropped ${game.look(code)}`} style={at(i)} disabled={game.found}
          onClick={() => { sayName(code); game.tap(code); }} aria-label={countryName(code)} data-testid={`meet-flag-${code}`}
        >
          <span key={game.tapped?.id === code ? game.tapped.n : 0} className="mi-dropped-flag"><Flag code={code} /></span>
          <span className="mi-name">{game.tapped?.id === code ? countryName(code) : ""}</span>
        </button>
      ))}
    </div>
  );
}

/** A string of flags in the wind. */
function Bunting({ codes }: { codes: string[] }) {
  return (
    <div className="mi-bunting">
      {[...codes].map((code, i) => (
        <span key={code} className="mi-hang" style={at(i)}><Flag code={code} /><span className="mi-name">{countryName(code)}</span></span>
      ))}
    </div>
  );
}

function beatsFor(codes: string[]): ShowBeat[] {
  const targets = codes.length > 2 ? [codes[1], codes[codes.length - 1]] : codes.slice(0, codes.length - 1);
  return [
    { id: "windows", ...S.lands(codes.length), mood: "wow" },
    { id: "fly", say: S.fly, mood: "zoom", ms: codes.length * 1100 },
    { id: "shapes", say: S.shapes, ms: 3400 },
    ...targets.map((code, i): ShowBeat => ({ id: `find-${code}`, say: S.find[i], ask: S.findAsk(countryName(code)), mood: i === 0 ? "oops" : "think" })),
    { id: "wave", say: S.wave, mood: "wave" },
  ];
}

function Stage({ codes, beatId, still, onDid }: { codes: string[] } & ShowStageProps) {
  switch (beatId) {
    case "windows": return <Windows codes={codes} still={still} onDid={onDid} />;
    case "fly": return <Flight codes={codes} still={still} />;
    case "shapes": return <Shapes codes={codes} />;
    case "wave": return <Bunting codes={codes} />;
    default: {
      // another order than in the windows, so it is the flag he looks at
      const mixed = [...codes.slice(2), ...codes.slice(0, 2)].reverse();
      return <Dropped key={beatId} codes={mixed} right={beatId.slice("find-".length)} onDid={onDid} />;
    }
  }
}

export function MeetIntro({ codes, ...show }: OpeningProps & { codes: string[] }) {
  const [beats] = useState(() => beatsFor(codes));
  return <ShowPlayer {...show} title={S.title} beats={beats} testId="tour-meet" stage={(stage) => <Stage codes={codes} {...stage} />} />;
}
