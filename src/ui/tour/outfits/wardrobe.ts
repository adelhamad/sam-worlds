// The wardrobe: which pieces each outfit draws, and in which layer. PogoArt.tsx
// places the layers inside Pogo's own moving groups, so clothes follow the body
// and the head in every mood without any motion of their own.
//   back   behind him (cape, backpack) - tilts with him
//   body   on the body, instead of the orange scout scarf
//   head   on the head, under the face (hats never cover the brows)
//   eyes   over the face (glasses, goggles: see eyewearStates.ts)
//   sleeve on both arms
import type { ComponentType } from "react";
import type { PogoMood } from "../pogoPoses";
import type { PogoPaint } from "../PogoProps";
import {
  Backpack, BretonShirt, BretonSleeve, EmbroideredVest, RoyalCape, RoyalCollar, StrapsAndCamera,
} from "./bodywear";
import { Goggles, SmallCrown } from "./headwear";
import { MakerApron, SafetyGlasses } from "./maker";
import { BowTieAndWatch, StripedScarf } from "./neckwear";
import type { PogoOutfitId } from "./outfitIds";

export interface Outfit {
  Back?: ComponentType;
  Body?: ComponentType<{ paint: PogoPaint }>;
  Head?: ComponentType;
  Eyes?: ComponentType<{ mood: PogoMood }>;
  Sleeve?: ComponentType<{ x: number }>;
  /** The antenna: `short` starts at the top of a hat, `front` is drawn over the headwear. */
  antenna?: { short?: boolean; front?: boolean };
}

const WARDROBE: Record<PogoOutfitId, Outfit> = {
  none: {},
  royal: { Head: SmallCrown, Back: RoyalCape, Body: RoyalCollar, antenna: { short: true } },
  checkers: { Body: StripedScarf },
  coder: { Eyes: Goggles, antenna: { front: true } },
  timekeeper: { Body: BowTieAndWatch },
  traveller: { Back: Backpack, Body: StrapsAndCamera },
  vest: { Body: EmbroideredVest },
  breton: { Body: BretonShirt, Sleeve: BretonSleeve },
  maker: { Head: SafetyGlasses, Body: MakerApron },
};

export const outfitArt = (id: PogoOutfitId): Outfit => WARDROBE[id];
