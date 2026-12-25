// Tick Tock shows — DATA. Each lesson that introduces an idea opens with one of
// these (TickParams.intro): beat by beat a big clock plays a short loop that
// SHOWS the idea, and then he turns the hands to a time himself. Strings:
// strings/tick.ts (TICK.meet.intros). Times are running totals of minutes after 12:00
// (4:30 = 270) so the hands always turn the right way.
import type { TickIntroKey, TickStep } from "../../engine/tick/types";
import { TICK } from "../../strings/tick";
import { beatsOf, type SceneBeat, type ShowScene } from "../showBeats";

export interface TickFrame {
  /** Running total of minutes the clock shows in this frame. */
  at: number;
  /** How long the frame stays (ms). */
  ms: number;
  /** Make one hand glow. */
  pulse?: "hour" | "minute";
}

/** What stays the same through a show: how the hands snap, what is painted on the face. */
interface TickLook {
  /** How the hands snap when he turns them (60 = he turns the short hand). */
  step: TickStep;
  /** Teaching overlays that follow the hands (also while he turns them). */
  show: {
    /** Paint the face: from 12 to the long hand up to half past, then from the hand on to 12 ("quarter to"). */
    wedge?: boolean;
    /** Minute ring 5, 10 … 55 on the rim; with `ringLit` the passed labels light up. */
    ring?: boolean;
    ringLit?: boolean;
    /** Highlight the hour the short hand has passed. */
    hourMark?: boolean;
    /** Light the single-minute marks since the last number. */
    ticks?: boolean;
    /** The long hand turns whole circles when the hour changes (false: it rests on 12). */
    spin?: boolean;
  };
  /** Under the clock: the hand legend, the time in words ("half past 4") or digits ("4:30"). */
  caption: "legend" | "words" | "digits";
}

export interface TickScene {
  /** The loop the clock plays (the first frame is jumped to, the rest glide). In his turn: only the first counts. */
  frames: TickFrame[];
  /** His turn: rest the hands on this running total, or turn the long hand one whole round from the start. */
  goal?: number | "round";
}

export interface TickIntro extends TickLook {
  title: string;
  beats: ShowScene<TickScene>[];
}

const hold = (at: number, ms: number, pulse?: TickFrame["pulse"]): TickFrame => ({ at, ms, pulse });

/** Frames from `from` to `to` (inclusive) every `by` minutes, `ms` each. */
function sweep(from: number, to: number, by: number, ms: number): TickFrame[] {
  const out: TickFrame[] = [];
  for (let at = from; at <= to; at += by) out.push({ at, ms });
  return out;
}

const M = TICK.meet.intros;

const show = (key: TickIntroKey, look: TickLook, scenes: SceneBeat<TickScene>[]): TickIntro => (
  { ...look, title: M[key].title, beats: beatsOf(key, M[key].tell, scenes) }
);

export const TICK_INTROS: Record<TickIntroKey, TickIntro> = {
  hands: show("hands", { step: 5, show: {}, caption: "legend" }, [
    // 10:10 — the hands far apart, both easy to see
    { id: "face", frames: [hold(570, 700), ...sweep(575, 605, 5, 110), hold(610, 3000)], mood: "giggle" },
    { id: "short", frames: [hold(610, 700, "hour"), hold(670, 700, "hour"), hold(730, 700, "hour"), hold(790, 1200, "hour")] },
    { id: "long", frames: [hold(610, 500, "minute"), ...[615, 620, 625, 630, 635, 640, 645, 650].map((at) => hold(at, 260, "minute")), hold(650, 1200, "minute")] },
    { id: "ride", frames: [hold(600, 0)], goal: "round" },
    { id: "round", frames: [hold(600, 900), ...sweep(603, 657, 3, 70), hold(660, 2200, "hour")], mood: "wow" },
  ]),
  oclock: show("oclock", { step: 60, show: { hourMark: true, spin: false }, caption: "words" }, [
    { id: "up", frames: [hold(60, 1400, "minute"), hold(60, 1000)] },
    { id: "which", frames: [hold(0, 900), ...sweep(60, 300, 60, 1000), hold(300, 900)] },
    { id: "hungry", frames: [hold(60, 0)], goal: 180 },
    { id: "bed", frames: [hold(180, 0)], goal: 480 },
    { id: "cuckoo", frames: [hold(480, 900), ...sweep(540, 720, 60, 1000), hold(720, 1400)], mood: "cheer" },
  ]),
  half: show("half", { step: 5, show: { wedge: true }, caption: "words" }, [
    { id: "pizza", frames: [hold(240, 900), ...sweep(241, 269, 1, 45), hold(270, 2600)] },
    { id: "six", frames: [hold(240, 1100), ...sweep(241, 269, 1, 45), hold(270, 2600, "minute")] },
    { id: "football", frames: [hold(420, 0)], goal: 450 },
    { id: "between", frames: [hold(450, 1500, "hour"), hold(450, 900)], mood: "wow" },
  ]),
  quarter: show("quarter", { step: 15, show: { wedge: true }, caption: "words" }, [
    { id: "four", frames: [hold(120, 900), hold(135, 900), hold(150, 900), hold(165, 900), hold(180, 1500)] },
    { id: "past", frames: [hold(120, 900), ...sweep(121, 134, 1, 55), hold(135, 2600)] },
    { id: "cartoon", frames: [hold(300, 0)], goal: 315 },
    { id: "to", frames: [hold(135, 900), ...sweep(136, 164, 1, 40), hold(165, 2600)] },
    { id: "bath", frames: [hold(360, 0)], goal: 405 },
  ]),
  fives: show("fives", { step: 5, show: { ring: true, ringLit: true }, caption: "digits" }, [
    { id: "secret", frames: [hold(420, 900), hold(425, 1500), hold(430, 1500)], mood: "sneak" },
    { id: "count", frames: [hold(420, 700), ...sweep(425, 450, 5, 720), hold(450, 1500)] },
    { id: "cookies", frames: [hold(420, 0)], goal: 440 },
    { id: "cake", frames: [hold(440, 0)], goal: 465 },
    { id: "sixty", frames: [hold(420, 700), ...sweep(425, 475, 5, 330), hold(480, 2200)], mood: "cheer" },
  ]),
  minutes: show("minutes", { step: 1, show: { ring: true, ticks: true }, caption: "digits" }, [
    { id: "tiny", frames: [hold(550, 1000), ...sweep(551, 555, 1, 700), hold(555, 1300)] },
    { id: "jump", frames: [hold(540, 900), hold(550, 1300), ...sweep(551, 553, 1, 800), hold(553, 1600)] },
    { id: "bus", frames: [hold(550, 0)], goal: 553 },
    { id: "ten", frames: [hold(550, 1300), ...sweep(551, 553, 1, 800), hold(553, 1600)], mood: "proud" },
  ]),
  later: show("later", { step: 5, show: { hourMark: true }, caption: "digits" }, [
    { id: "round", frames: [hold(300, 1200), ...sweep(302, 358, 2, 70), hold(360, 2200)] },
    { id: "same", frames: [hold(300, 1200, "hour"), hold(360, 2400, "hour")] },
    { id: "friend", frames: [hold(300, 0)], goal: 360 },
    { id: "trick", frames: [hold(150, 0)], goal: 210, mood: "sneak" },
    { id: "changed", frames: [hold(150, 1300), ...sweep(152, 208, 2, 60), hold(210, 2200)] },
  ]),
};
