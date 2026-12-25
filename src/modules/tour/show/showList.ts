// Which lessons have a show, and what it is: the one place that knows. The
// lesson player, the path, the film shelf and the parent page all ask here.
import { courseUnitOfStage, type Course } from "../../../content/courses";
import type { StageDef } from "../../../content/types";
import { checkersParams } from "../../../content/checkers/units";
import { chessParams } from "../../../content/chess/units";
import { codeParams } from "../../../content/code/units";
import { kitParams } from "../../../content/kitCourse";
import { langParams } from "../../../content/langCourse";
import { printParams } from "../../../content/print/units";
import { tickParams } from "../../../content/tick/units";
import { tourParams } from "../../../content/tour/units";
import type { CheckersIntroKey } from "../../../engine/checkers/types";
import type { ChessIntroKey } from "../../../engine/chess/types";
import type { CodeIntroKey } from "../../../engine/code/types";
import type { KitSlide } from "../../../engine/kit/types";
import type { LangParams } from "../../../engine/lang/types";
import type { PrintIntroKey } from "../../../engine/print/types";
import type { TickIntroKey } from "../../../engine/tick/types";

/** More new countries than this is a mix-up lesson: nobody new to meet. */
const MEET_MAX = 4;

export type Opening =
  | { kind: "countries"; codes: string[] }
  | { kind: "chess"; intro: ChessIntroKey }
  | { kind: "checkers"; intro: CheckersIntroKey }
  | { kind: "code"; intro: CodeIntroKey }
  | { kind: "tick"; intro: TickIntroKey }
  | { kind: "print"; intro: PrintIntroKey }
  | { kind: "kit"; slides: KitSlide[] }
  | { kind: "lang"; params: LangParams };

const byIntro = <K extends Opening["kind"], I>(kind: K, intro: I | undefined) => (intro ? { kind, intro } : null);

const FINDERS: Partial<Record<string, (stage: StageDef) => Opening | null>> = {
  kit: (stage) => {
    const slides = kitParams(stage).intro;
    return slides?.length ? { kind: "kit", slides } : null;
  },
  lang: (stage) => {
    const params = langParams(stage);
    return params.teach.length + params.letters.length ? { kind: "lang", params } : null;
  },
  tour: (stage) => {
    const codes = tourParams(stage).focus;
    return codes.length <= MEET_MAX ? { kind: "countries", codes } : null;
  },
  code: (stage) => byIntro("code", codeParams(stage).intro),
  tick: (stage) => byIntro("tick", tickParams(stage).intro),
  print: (stage) => byIntro("print", printParams(stage).intro),
  checkers: (stage) => byIntro("checkers", checkersParams(stage).intro),
  chess: (stage) => byIntro("chess", chessParams(stage).intro),
};

/** The show a lesson opens with, or null. */
export function openingOf(stage: StageDef): Opening | null {
  return FINDERS[stage.generator]?.(stage) ?? null;
}

export function hasShow(stage: StageDef): boolean {
  return openingOf(stage) !== null;
}

/** Every lesson of the course that has a show, in path order. */
export function showStages(course: Course): StageDef[] {
  return course.world.stages.filter(hasShow);
}

/** The show that explains this lesson: its own, else the nearest earlier one of its unit. */
export function showFor(stage: StageDef): StageDef | null {
  const lessons = courseUnitOfStage(stage.id)?.lessons ?? [stage];
  const upTo = lessons.slice(0, lessons.findIndex((item) => item.id === stage.id) + 1);
  return upTo.reverse().find(hasShow) ?? null;
}
