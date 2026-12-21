// Checkers Club curriculum — units and lessons are DATA. Moving on the dark
// squares, jumping, double jumps, crowning a king, then "you must jump" and
// clearing the board. Each unit has three lessons and a champion lesson, then a
// treasure chest holding a keepsake. Stage ids are permanent (saves reference
// them): only ever APPEND units or lessons.
import type { Course, CourseUnit } from "../courseTypes";
import { iconRef } from "../iconNames";
import type { StageDef } from "../types";
import type { CheckerKind, CheckersIntroKey, CheckersParams, CheckersTask } from "../../engine/checkers/types";

export const CHECKERS_WORLD_ID = "checkers";

interface LessonSeed {
  name: string;
  tasks: CheckersTask[];
  intro?: CheckersIntroKey;
  /** Overrides the unit's checker kinds for this lesson. */
  pieces?: CheckerKind[];
}

interface UnitSeed {
  name: string;
  icon: string;
  hue: string;
  blurb: string;
  pieces: CheckerKind[];
  /** Jumping has been taught: enemy checkers may stand on the board. */
  jumps: boolean;
  /** Chains of jumps have been taught. */
  chains?: boolean;
  /** "If you can jump, you must jump" is on for every mission. */
  mustJump?: boolean;
  lessons: [LessonSeed, LessonSeed, LessonSeed, LessonSeed];
  souvenir: CourseUnit["souvenir"];
}

const SEEDS: UnitSeed[] = [
  {
    name: "First Steps", icon: iconRef("footprints"), hue: "#ff7a59", blurb: "Step forward on the dark squares!",
    pieces: ["M"], jumps: false,
    lessons: [
      { name: "Meet the Checkers", tasks: ["spot-steps", "stars"], intro: "board" },
      { name: "Step by Step", tasks: ["stars", "spot-steps"] },
      { name: "Star Path", tasks: ["stars", "spot-steps"] },
      { name: "Steps Champion", tasks: ["spot-steps", "stars"] },
    ],
    souvenir: { icon: iconRef("checker"), name: "Lucky Checker" },
  },
  {
    name: "Jump!", icon: iconRef("target"), hue: "#ffd166", blurb: "Hop over to capture!",
    pieces: ["M"], jumps: true,
    lessons: [
      { name: "Hop Over", tasks: ["spot-jumps", "capture"], intro: "jump" },
      { name: "Jump Hunt", tasks: ["capture", "spot-jumps"] },
      { name: "Jump and Go", tasks: ["capture", "stars", "spot-jumps"] },
      { name: "Jump Champion", tasks: ["spot-steps", "spot-jumps", "stars", "capture"] },
    ],
    souvenir: { icon: iconRef("shoe"), name: "Springy Shoe" },
  },
  {
    name: "Double Jumps", icon: iconRef("bolt"), hue: "#6ea8ff", blurb: "Jump, and jump again!",
    pieces: ["M"], jumps: true, chains: true,
    lessons: [
      { name: "Jump Again", tasks: ["double", "capture"], intro: "double" },
      { name: "Chain Jumps", tasks: ["double", "spot-jumps"] },
      { name: "Big Chains", tasks: ["double", "capture", "stars"] },
      { name: "Double Champion", tasks: ["spot-jumps", "capture", "double", "stars"] },
    ],
    souvenir: { icon: iconRef("rocket"), name: "Double Rocket" },
  },
  {
    name: "Crown a King", icon: iconRef("crown"), hue: "#b794ff", blurb: "Reach the far row!",
    pieces: ["M", "K"], jumps: true, chains: true,
    lessons: [
      { name: "Race to the Top", tasks: ["spot-steps", "crown"], intro: "crown", pieces: ["M"] },
      { name: "King Steps", tasks: ["spot-steps", "stars"], intro: "king", pieces: ["K"] },
      { name: "King Jumps", tasks: ["spot-jumps", "capture", "crown"], pieces: ["K", "M"] },
      { name: "Crown Champion", tasks: ["spot-steps", "crown", "stars", "capture"] },
    ],
    souvenir: { icon: iconRef("crown"), name: "King's Crown" },
  },
  {
    name: "Clear the Board", icon: iconRef("star"), hue: "#5fd68b", blurb: "If you can jump, you must!",
    pieces: ["M", "K"], jumps: true, chains: true, mustJump: true,
    lessons: [
      { name: "You Must Jump", tasks: ["spot-movers", "capture"], intro: "must" },
      { name: "Clean Sweep", tasks: ["clear", "spot-movers"] },
      { name: "Jump Master", tasks: ["clear", "double", "spot-jumps"] },
      { name: "Checkers Champion", tasks: ["spot-movers", "double", "crown", "clear"] },
    ],
    souvenir: { icon: iconRef("trophy"), name: "Checkers Cup" },
  },
];

const pad = (n: number) => String(n).padStart(2, "0");

function buildUnit(seed: UnitSeed, unitIndex: number): CourseUnit {
  const lessons = seed.lessons.map((lesson, slot): StageDef => {
    const champion = slot === seed.lessons.length - 1;
    const params: CheckersParams = {
      pieces: lesson.pieces ?? seed.pieces,
      tasks: lesson.tasks,
      jumps: seed.jumps,
      chains: seed.chains === true,
      mustJump: seed.mustJump === true,
      ...(lesson.intro ? { intro: lesson.intro } : {}),
    };
    return {
      id: `checkers-u${pad(unitIndex + 1)}-l${slot + 1}`,
      name: lesson.name,
      generator: "checkers",
      params: params as unknown as StageDef["params"],
      questions: champion ? 10 : 8,
      mechanic: "tour",
      payout: 22 + unitIndex * 2 + (champion ? 8 : 0),
      skill: "checkers",
    };
  });
  return {
    id: `checkers-u${pad(unitIndex + 1)}`,
    name: seed.name, icon: seed.icon, hue: seed.hue, blurb: seed.blurb,
    lessons, chestDust: 40 + unitIndex * 10, souvenir: seed.souvenir,
  };
}

export const CHECKERS_UNITS: CourseUnit[] = SEEDS.map(buildUnit);

let stageCount = 0;
const milestones = CHECKERS_UNITS.map((unit) => {
  stageCount += unit.lessons.length;
  return { stage: stageCount, name: `${unit.name} Star`, icon: unit.icon };
});

const TITLE = "Checkers Club";
const TAGLINE = "Jump, capture, get a crown!";

export const CHECKERS_COURSE: Course = {
  id: "checkers", worldId: CHECKERS_WORLD_ID, title: TITLE, icon: iconRef("checker"),
  tagline: TAGLINE, path: "/checkers", hue: "#ff7a59", subject: "think", isNew: true,
  units: CHECKERS_UNITS,
  world: {
    id: CHECKERS_WORLD_ID, name: TITLE, icon: iconRef("checker"), tagline: TAGLINE,
    stages: CHECKERS_UNITS.flatMap((unit) => unit.lessons), milestones,
  },
};

export function checkersParams(stage: StageDef): CheckersParams {
  return stage.params as unknown as CheckersParams;
}
