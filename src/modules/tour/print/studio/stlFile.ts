// A design as a real file for a real printer: the share sheet on phones and
// tablets (AirDrop, Files…), a plain download on computers. Nothing is sent
// anywhere by the game itself.
import { designSolids, type StudioDesign } from "../../../../engine/print/design";
import { modelTriangles } from "../../../../engine/print/mesh";
import { stlBytes } from "../../../../engine/print/stl";
import { persona } from "../../../../persona.config";

export type SaveResult = "shared" | "saved" | "stopped" | "none";

const owner = persona.name.toLowerCase().replace(/[^a-z0-9]+/g, "");

export const stlName = (design: StudioDesign) => `${owner}s-${design.piece}.stl`;

function stlFile(design: StudioDesign): File {
  const bytes = stlBytes(modelTriangles(designSolids(design)), `${persona.name}'s ${design.piece}, mm, z up`);
  return new File([bytes], stlName(design), { type: "model/stl" });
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
export async function saveStl(designs: StudioDesign[]): Promise<SaveResult> {
  try {
    const files = designs.map(stlFile);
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
