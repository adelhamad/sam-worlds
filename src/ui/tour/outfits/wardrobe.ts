// The wardrobe: which pieces each outfit draws, and in which layer. PogoArt.tsx
// places the layers inside Pogo's own moving groups, so clothes follow the body
// and the head in every mood without any motion of their own.
//   back   behind him (cape, backpack) - tilts with him
//   body   on the body, instead of the orange scout scarf
//   head   on the head, under the face (hats never cover the brows)
//   eyes   over the face (glasses, goggles: see eyewearStates.ts)
//   sleeve on both arms; held: in the left mitten
import type { ComponentType } from "react";
import type { PogoMood } from "../pogoPoses";
import type { PogoPaint } from "../PogoProps";
import {
  Backpack, BretonShirt, BretonSleeve, CoatAndCollar, CoatSleeve, EmbroideredVest, LittleBrush, RoyalCape, RoyalCollar, StrapsAndCamera,
} from "./bodywear";
import { DarkGlasses, ExplorerHat, Fedora, Goggles, SmallCrown } from "./headwear";
import { BowTieAndWatch, Neckerchief, StripedScarf } from "./neckwear";
import type { PogoOutfitId } from "./outfitIds";

export interface Outfit {
  Back?: ComponentType;
  Body?: ComponentType<{ paint: PogoPaint }>;
  Head?: ComponentType;
  Eyes?: ComponentType<{ mood: PogoMood }>;
  Sleeve?: ComponentType<{ x: number }>;
  Held?: ComponentType<{ x: number }>;
  /** The antenna: `short` starts at the top of a hat, `front` is drawn over the headwear. */
  antenna?: { short?: boolean; front?: boolean };
}

const WARDROBE: Record<PogoOutfitId, Outfit> = {
  none: {},
  explorer: { Head: ExplorerHat, Body: Neckerchief, Held: LittleBrush, antenna: { short: true, front: true } },
  spy: { Head: Fedora, Body: CoatAndCollar, Sleeve: CoatSleeve, Eyes: DarkGlasses, antenna: { short: true, front: true } },
  royal: { Head: SmallCrown, Back: RoyalCape, Body: RoyalCollar, antenna: { short: true } },
  checkers: { Body: StripedScarf },
  coder: { Eyes: Goggles, antenna: { front: true } },
  timekeeper: { Body: BowTieAndWatch },
  traveller: { Back: Backpack, Body: StrapsAndCamera },
  vest: { Body: EmbroideredVest },
  breton: { Body: BretonShirt, Sleeve: BretonSleeve },
};

/** Moods whose left mitten touches the face or the belly: the brush is put away. */
const HANDS_BUSY = new Set<PogoMood>(["oops", "worried", "giggle", "sleep", "splat", "zoom"]);

export const outfitArt = (id: PogoOutfitId): Outfit => WARDROBE[id];
export const holdsItem = (mood: PogoMood): boolean => !HANDS_BUSY.has(mood);
