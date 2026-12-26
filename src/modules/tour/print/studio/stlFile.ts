// A design as a real file for a real printer: the share sheet on phones and
// tablets (AirDrop, Files…), a plain download on computers. Nothing is sent
// anywhere by the game itself.
import { designSolids, type StudioDesign } from "../../../../engine/print/design";
import { modelTriangles } from "../../../../engine/print/mesh";
import { stlBytes } from "../../../../engine/print/stl";
import { makeToy, type ToyDesign, type ToyId, type ToyPart } from "../../../../engine/print/toys";
import type { Solid } from "../../../../engine/print/types";
import { persona } from "../../../../persona.config";
import { styleName } from "../../../../strings/print/toys";

export type SaveResult = "shared" | "saved" | "stopped" | "none";

const owner = persona.name.toLowerCase().replace(/[^a-z0-9]+/g, "");

export const stlName = (design: StudioDesign) => `${owner}s-${design.piece}.stl`;

export interface StlOrder { file: string; title: string; solids: Solid[] }

const orderOf = (design: StudioDesign): StlOrder => ({ file: stlName(design), title: design.piece, solids: designSolids(design) });

/** The files of a toy: one for each part. A top of the Magic Piece carries its own name, so he can collect them. */
export function toyFiles(design: ToyDesign): Array<StlOrder & { part: ToyPart["id"] }> {
  const { toy, style } = design;
  const names: Partial<Record<ToyId, Record<ToyPart["id"], string>>> = { magic: { body: "magic-body", top: `magic-top-${styleName(toy, style).toLowerCase().replace(/[^a-z0-9]+/g, "-")}` }, top: { body: "spinning-top-disc", top: "spinning-top-stick" } };
  return makeToy(design).plate.map(({ id, solids }) => {
    const title = names[toy]?.[id] ?? toy;
    return { part: id, file: `${owner}s-${title}.stl`, title, solids };
  });
}

function stlFile({ file, title, solids }: StlOrder): File {
  return new File([stlBytes(modelTriangles(solids), `${persona.name}'s ${title}, mm, z up`)], file, { type: "model/stl" });
}

function download(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  document.body.append(link);
  link.click();
  link.remove();
  // Some browsers read the file only after the click is over.
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

const canShare = (files: File[]) => navigator.maxTouchPoints > 0 && typeof navigator.canShare === "function" && navigator.canShare({ files });

/** Call it straight from a tap: the share sheet only opens then. */
export const saveStl = (designs: StudioDesign[]): Promise<SaveResult> => saveFiles(designs.map(orderOf));

/** The same for any solids. */
export async function saveFiles(orders: StlOrder[]): Promise<SaveResult> {
  try {
    const files = orders.map(stlFile);
    if (canShare(files)) {
      try {
        await navigator.share({ files });
        return "shared";
      } catch (error) {
        // Closed the sheet: that is his choice, not a problem.
        if (error instanceof DOMException && error.name === "AbortError") return "stopped";
      }
    }
    // One after the other, or the browser keeps only the last.
    for (const [i, file] of files.entries()) {
      if (i) await new Promise((next) => { setTimeout(next, 400); });
      download(file);
    }
    return "saved";
  } catch {
    return "none";
  }
}
