// Print Lab — words of the Toy Box and the Magic Piece. For a 7-year-old: short,
// warm and true. No emoji, never "wrong" or "fail".
import type { DesignReport } from "../../engine/print/designCheck";
import type { FunTop } from "../../engine/print/funTops";
import type { Fit, MagicTop } from "../../engine/print/magic";
import type { ToyDesign, ToyId, ToyStyle } from "../../engine/print/toys";
import { STUDIO } from "./studio";

const TOY: Record<ToyId, string> = {
  magic: "Magic Piece", top: "Spinner", rocket: "Rocket", snowman: "Snowman", pot: "Pot", robot: "Robot", dino: "Dinosaur", castle: "Castle",
  car: "Car", boat: "Boat", house: "House", lighthouse: "Lighthouse", penguin: "Penguin", sea: "Sea Animal", cat: "Cat", crown: "Crown", trophy: "Trophy", tree: "Tree",
};

const FUN: Record<FunTop, string> = { star: "Star", cat: "Cat", ghost: "Ghost", robot: "Robot", rocket: "Rocket", tree: "Tree", mushroom: "Mushroom", snowman: "Snowman" };
/** On the Magic Piece the classic heads are called by the piece they make. */
const CHESS: Partial<Record<MagicTop, string>> = {
  ball: STUDIO.piece.pawn, castle: STUDIO.piece.rook, mitre: STUDIO.piece.bishop, horse: STUDIO.piece.knight, crown: STUDIO.piece.queen, cross: STUDIO.piece.king, points: "Star crown",
};
const TOPS: Record<MagicTop, string> = { ...STUDIO.design.heads, ...CHESS, ...FUN };

const STYLE: Record<Exclude<ToyId, "magic">, Partial<Record<ToyStyle, string>>> = {
  top: { smooth: "Smooth", steps: "Steps", gear: "Gear" },
  rocket: { classic: "Round", slim: "Slim", stripes: "Rings" },
  snowman: { tophat: "Top hat", bobble: "Bobble hat", bucket: "Bucket" },
  pot: { bowl: "Bowl", vase: "Vase", barrel: "Barrel" },
  robot: { square: "Square", round: "Round", screen: "Big screen" },
  dino: { longneck: "Long neck", trex: "T. rex", spiky: "Spiky" },
  castle: { roofs: "Roofs", walls: "Walls", mixed: "Both" },
  car: { city: "City car", racer: "Racer", truck: "Truck" },
  boat: { sail: "Sail boat", steam: "Steamer", pirate: "Pirates" },
  house: { cottage: "Cottage", town: "Town house", mushroom: "Mushroom" },
  lighthouse: { rings: "Rings", rocks: "Rocks", dome: "Dome" },
  penguin: { plain: "Plain", tophat: "Top hat", bobble: "Bobble hat" },
  sea: { whale: "Whale", fish: "Fish", turtle: "Turtle" },
  cat: { sitting: "Sitting", collar: "Collar", crowned: "King cat" },
  crown: { points: "Points", pearls: "Pearls", wall: "Castle" },
  trophy: { cup: "Cup", star: "Star", ball: "Ball" },
  tree: { fir: "Fir", round: "Round", star: "With a star" },
};

export const styleName = (toy: ToyId, style: ToyStyle): string => (toy === "magic" ? TOPS[style as MagicTop] : STYLE[toy][style]) ?? style;

export const TOY_WORDS = {
  title: "Toy Box",
  toy: TOY,
  hello: "Not just chess! What will you print?",
  fresh: (toy: ToyId) => `New: the ${TOY[toy]} is ready!`,
  lockedLine: (toy: ToyId, unit: number) => `Finish unit ${unit} to open the ${TOY[toy]}.`,
  door: { magic: "One body, every top!", toys: "Cars, robots, a dino…" },

  tools: { style: "Shape", top: "Top", size: "Height", wide: "Width", fit: "Fit", color: "Colour" },
  help: {
    style: "Which one do you like?",
    top: "Swap the top. It turns into a new piece!",
    size: "How tall? Slide the ruler!",
    wide: "How wide?",
    fit: "How much air is round the peg?",
    color: "Which plastic will you load?",
    color2: "Two parts, two colours!",
  },
  groups: { chess: "Chess", fancy: "Fancy", fun: "Fun" },
  fits: { snug: "Snug", usual: "Normal", easy: "Easy" } satisfies Record<Fit, string>,
  body: "Bottom part",
  topPart: "Top part",
  apart: "Take it apart",
  together: "Put it together",
  preview: (toy: ToyId) => `Your ${TOY[toy]} in 3D. Drag to turn it.`,

  save: {
    both: "Save both parts",
    part: { magic: { body: "Just the body", top: "Just this top" }, top: { body: "Just the disc", top: "Just the stick" } },
    allTops: "Save all 6 chess tops",
    how: {
      magic: "Print the body once. Then print as many tops as you like: every one fits!",
      top: "Print both parts. Push the stick into the disc and spin it!",
    },
    steps: (design: ToyDesign, report: DesignReport, twoParts: boolean): string[] => {
      const [open, plastic] = STUDIO.save.steps(report);
      const shaky = report.lamps.some((lamp) => lamp.id === "stand" && !lamp.ok);
      return [
        open, plastic,
        shaky ? "It is tall for its foot: add a brim." : "It should hold without a brim.",
        "Supports: off. Every part is shaped to print without them.",
        ...(twoParts ? [`The parts push together: a 7 mm peg with ${{ snug: "0.1", usual: "0.2", easy: "0.3" }[design.fit]} mm of air all round. Every printer differs, so print one top first. Too tight? Choose “Easy” and save the tops again; the body stays.`] : []),
        ...(design.toy === "magic" ? ["All tops fit every body, whatever its height or width. The small parts are not for children under 3."] : []),
      ];
    },
  },
} as const;
