// Print Lab curriculum — units and lessons are DATA. The story: Pogo's chess
// set is missing its pieces, so Sam learns to MAKE them — how a real 3D printer
// works, how to think in layers, why prints go badly and how to cure them, how
// to design (blocks, spun outlines, code), how to ask an AI exactly, and how to
// take one idea all the way to a real print. Every finished unit unlocks the
// next chess piece in the studio (My Chess Set), which saves real STL files.
// Stage ids are permanent: only ever APPEND units or lessons.
import type { Course, CourseUnit } from "../courseTypes";
import { iconRef } from "../iconNames";
import type { StageDef } from "../types";
import type { PrintIntroKey, PrintParams, PrintTask } from "../../engine/print/types";
import { printKit } from "./bank";

export const PRINT_WORLD_ID = "printlab";

interface LessonSeed {
  name: string;
  tasks: PrintTask[];
  intro?: PrintIntroKey;
  /** Ids from ./bank.ts. */
  kit?: string[];
}

interface UnitSeed {
  name: string;
  icon: string;
  hue: string;
  blurb: string;
  lessons: LessonSeed[];
  souvenir: CourseUnit["souvenir"];
}

const SEEDS: UnitSeed[] = [
  {
    name: "Meet the Printer", icon: iconRef("printer"), hue: "#ff9f43", blurb: "A robot that draws with hot plastic!",
    lessons: [
      { name: "The Making Machine", tasks: ["parts"], intro: "machine", kit: ["print-jobs"] },
      { name: "Left, Back, Up", tasks: ["drive"], intro: "axes" },
      { name: "One Long Line", tasks: ["path"], intro: "line" },
      { name: "Safe Hands", tasks: ["parts", "path"], intro: "safety", kit: ["print-safe"] },
      { name: "Machine Champion", tasks: ["parts", "path", "drive"] },
    ],
    souvenir: { icon: iconRef("spool"), name: "First Spool", piece: "P" },
  },
  {
    name: "Layer by Layer", icon: iconRef("layers"), hue: "#6ea8ff", blurb: "Big things are thin slices!",
    lessons: [
      { name: "Stack the Slices", tasks: ["stack"], intro: "layers" },
      { name: "The Slicer", tasks: ["slice", "stack"], intro: "slicer" },
      { name: "Thin or Thick?", tasks: ["slice"], intro: "thin", kit: ["print-layer-count", "print-steps"] },
      { name: "Layer Champion", tasks: ["path", "slice", "stack"], kit: ["print-layer-count"] },
    ],
    souvenir: { icon: iconRef("layers"), name: "Rook of Layers", piece: "R" },
  },
  {
    name: "Will It Stand?", icon: iconRef("pillar"), hue: "#5fd68b", blurb: "Plastic cannot float in the air!",
    lessons: [
      { name: "No Floating", tasks: ["support"], intro: "gravity" },
      { name: "Tip It Over", tasks: ["turn"], intro: "tumble" },
      { name: "Helper Posts", tasks: ["support", "turn"], intro: "posts", kit: ["print-stands"] },
      { name: "Gravity Champion", tasks: ["support", "stack", "turn"] },
    ],
    souvenir: { icon: iconRef("pillar"), name: "Steady Bishop", piece: "B" },
  },
  {
    name: "Print Doctor", icon: iconRef("stethoscope"), hue: "#ff6f91", blurb: "Look, think, fix, try again!",
    lessons: [
      { name: "Sick Prints", tasks: ["doctor"], intro: "doctor" },
      { name: "Stick to the Bed", tasks: ["doctor", "path"], intro: "stick" },
      { name: "Hot, Cold, Fast", tasks: ["doctor", "support"], intro: "heat", kit: ["print-why"] },
      { name: "Doctor Champion", tasks: ["support", "turn", "doctor"], kit: ["print-why"] },
    ],
    souvenir: { icon: iconRef("stethoscope"), name: "Doctor's Knight", piece: "N" },
  },
  {
    name: "Block Builder", icon: iconRef("cube"), hue: "#ffd166", blurb: "Now YOU design the shape!",
    lessons: [
      { name: "Copy the Model", tasks: ["copy"], intro: "cubes" },
      { name: "Three Shadows", tasks: ["views", "copy"], intro: "shadows" },
      { name: "Millimetres", tasks: ["copy"], intro: "ruler", kit: ["print-mm", "print-mm-order"] },
      { name: "Builder Champion", tasks: ["copy", "slice", "views"], kit: ["print-mm"] },
    ],
    souvenir: { icon: iconRef("cube"), name: "Block Queen", piece: "Q" },
  },
  {
    name: "Spin a Piece", icon: iconRef("pawn"), hue: "#b794ff", blurb: "Draw half, spin it round!",
    lessons: [
      { name: "Spin the Line", tasks: ["spin"], intro: "spin" },
      { name: "Chess Outlines", tasks: ["spin", "slice"], intro: "profile" },
      { name: "Strong Shapes", tasks: ["spin", "support"], kit: ["print-strong"] },
      { name: "Spin Champion", tasks: ["slice", "turn", "spin"] },
    ],
    souvenir: { icon: iconRef("crown"), name: "Spinning King", piece: "K" },
  },
  {
    name: "Code a Shape", icon: iconRef("laptop"), hue: "#22b8a6", blurb: "Words and numbers make things!",
    lessons: [
      { name: "Shape Words", tasks: ["code"], intro: "code" },
      { name: "Change the Number", tasks: ["code", "copy"], intro: "numbers", kit: ["print-code-words"] },
      { name: "Build a Pawn", tasks: ["code", "spin"], kit: ["print-code-words"] },
      { name: "Code Champion", tasks: ["spin", "views", "code"] },
    ],
    souvenir: { icon: iconRef("laptop"), name: "Shape Coder" },
  },
  {
    name: "Ask the AI", icon: iconRef("robot"), hue: "#ff7a59", blurb: "Say exactly what you want!",
    lessons: [
      { name: "The AI Helper", tasks: ["ask"], intro: "ai", kit: ["print-ai-facts"] },
      { name: "Say It Exactly", tasks: ["ask"], intro: "exact", kit: ["print-ask-build"] },
      { name: "Check Its Work", tasks: ["fix"], intro: "check", kit: ["print-ai-facts"] },
      { name: "Fix It Together", tasks: ["ask", "fix", "code"] },
      { name: "AI Champion", tasks: ["code", "ask", "fix"], kit: ["print-ask-build"] },
    ],
    souvenir: { icon: iconRef("chat"), name: "Clear Speaker" },
  },
  {
    name: "Make It Real", icon: iconRef("rocket"), hue: "#8b6cff", blurb: "From your idea to your hand!",
    lessons: [
      { name: "The Whole Trip", tasks: ["ask", "turn"], intro: "journey", kit: ["print-trip"] },
      { name: "Will It Fit?", tasks: ["views", "code"], intro: "fit", kit: ["print-fit"] },
      { name: "Print Day", tasks: ["doctor", "support", "path"], intro: "real", kit: ["print-day"] },
      { name: "Master Maker", tasks: ["stack", "turn", "code", "doctor", "spin", "fix"] },
    ],
    souvenir: { icon: iconRef("trophy"), name: "Master Maker Cup" },
  },
];

const pad = (n: number) => String(n).padStart(2, "0");

function buildUnit(seed: UnitSeed, unitIndex: number): CourseUnit {
  const lessons = seed.lessons.map((lesson, slot): StageDef => {
    const champion = slot === seed.lessons.length - 1;
    const kit = printKit(...(lesson.kit ?? []));
    const params: PrintParams = {
      tasks: lesson.tasks,
      unit: unitIndex,
      ...(kit.length ? { kit } : {}),
      ...(lesson.intro ? { intro: lesson.intro } : {}),
    };
    return {
      id: `print-u${pad(unitIndex + 1)}-l${slot + 1}`,
      name: lesson.name,
      generator: "print",
      params: params as unknown as StageDef["params"],
      // These puzzles take longer than a card, so lessons are shorter.
      questions: champion ? 8 : 6,
      mechanic: "tour",
      payout: 24 + unitIndex * 2 + (champion ? 8 : 0),
      skill: "print",
    };
  });
  return {
    id: `print-u${pad(unitIndex + 1)}`,
    name: seed.name, icon: seed.icon, hue: seed.hue, blurb: seed.blurb,
    lessons, chestDust: 40 + unitIndex * 10, souvenir: seed.souvenir,
  };
}

export const PRINT_UNITS: CourseUnit[] = SEEDS.map(buildUnit);

let stageCount = 0;
const milestones = PRINT_UNITS.map((unit) => {
  stageCount += unit.lessons.length;
  return { stage: stageCount, name: `${unit.name} Star`, icon: unit.icon };
});

const TAGLINE = "Make real things with a 3D printer!";

export const PRINT_COURSE: Course = {
  id: "print", worldId: PRINT_WORLD_ID, title: "Print Lab", icon: iconRef("printer"),
  tagline: TAGLINE, path: "/print", hue: "#ff9f43", subject: "create", isNew: true,
  units: PRINT_UNITS,
  world: {
    id: PRINT_WORLD_ID, name: "Print Lab", icon: iconRef("printer"), tagline: TAGLINE,
    stages: PRINT_UNITS.flatMap((unit) => unit.lessons), milestones,
  },
};

export function printParams(stage: StageDef): PrintParams {
  return stage.params as unknown as PrintParams;
}
