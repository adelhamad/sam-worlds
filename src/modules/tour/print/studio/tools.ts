import { OWN_PIECES, type StudioDesign } from "../../../../engine/print/design";

export type ToolId = "size" | "foot" | "neck" | "rings" | "head" | "notches" | "color" | "own";
/** Every tool picture; "fit" belongs to toys of two parts. */
export type ToolPicture = ToolId | "fit";

export const STATIONS = ["design", "check", "print", "save", "ask"] as const;
export type Station = (typeof STATIONS)[number];

/** The tools a piece offers now (his own outline already holds the neck, rings and top). */
export function toolsOf(design: StudioDesign): ToolId[] {
  const own = OWN_PIECES.includes(design.piece);
  if (design.ownOn) return ["size", "foot", "own", "color"];
  return ["size", "foot", "neck", "rings", "head", ...(design.piece === "rook" ? ["notches" as const] : []), "color", ...(own ? ["own" as const] : [])];
}
