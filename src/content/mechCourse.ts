// Builds a mechanic course (Fossil Hunters, Spy School) from unit seeds. Stage ids
// are `<course>-uNN-lM` and permanent: only ever APPEND units or lessons.
import type { MechIntro, MechParams, MechSlot } from "../engine/mech/types";
import type { KitTemplate } from "../engine/kit/types";
import type { Course, CourseSubject, CourseUnit } from "./courseTypes";
import type { IconRef } from "./iconNames";
import type { StageDef } from "./types";

export interface MechLessonSeed {
  name: string;
  /** Mechanics from gentlest to hardest: the first opens the lesson, the last closes it. */
  tasks: MechSlot[];
  kit?: KitTemplate[];
  intro?: MechIntro;
}

export interface MechUnitSeed {
  name: string;
  icon: IconRef;
  hue: string;
  blurb: string;
  lessons: [MechLessonSeed, MechLessonSeed, MechLessonSeed, MechLessonSeed];
  souvenir: { icon: IconRef; name: string };
}

export interface MechCourseSeed {
  id: MechParams["course"];
  worldId: string;
  title: string;
  icon: IconRef;
  tagline: string;
  path: string;
  hue: string;
  subject: CourseSubject;
  units: MechUnitSeed[];
}

const pad = (n: number) => String(n).padStart(2, "0");

function buildUnit(course: MechCourseSeed, seed: MechUnitSeed, unitIndex: number): CourseUnit {
  const id = `${course.id}-u${pad(unitIndex + 1)}`;
  const lessons = seed.lessons.map((lesson, slot): StageDef => {
    const champion = slot === seed.lessons.length - 1;
    const params: MechParams = {
      course: course.id, tasks: lesson.tasks,
      ...(lesson.kit ? { kit: lesson.kit } : {}), ...(lesson.intro ? { intro: lesson.intro } : {}),
    };
    return {
      id: `${id}-l${slot + 1}`, name: lesson.name, generator: "mech", params: params as unknown as StageDef["params"],
      questions: champion ? 10 : 8, mechanic: "tour", payout: 22 + unitIndex * 2 + (champion ? 8 : 0), skill: course.id,
    };
  });
  return {
    id, name: seed.name, icon: seed.icon, hue: seed.hue, blurb: seed.blurb, lessons,
    chestDust: 40 + unitIndex * 10, souvenir: seed.souvenir,
  };
}

export function defineMechCourse(seed: MechCourseSeed): Course {
  const units = seed.units.map((unit, index) => buildUnit(seed, unit, index));
  let stage = 0;
  const milestones = units.map((unit) => {
    stage += unit.lessons.length;
    return { stage, name: `${unit.name} Star`, icon: unit.icon };
  });
  return {
    id: seed.id, worldId: seed.worldId, title: seed.title, icon: seed.icon, tagline: seed.tagline,
    path: seed.path, hue: seed.hue, subject: seed.subject, isNew: true, units,
    world: { id: seed.worldId, name: seed.title, icon: seed.icon, tagline: seed.tagline, stages: units.flatMap((unit) => unit.lessons), milestones },
  };
}

export function mechParams(stage: StageDef): MechParams {
  return stage.params as unknown as MechParams;
}
