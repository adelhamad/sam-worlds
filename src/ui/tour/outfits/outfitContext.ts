import { createContext, useContext } from "react";
import type { PogoOutfitId } from "./outfitIds";

export const PogoOutfitContext = createContext<PogoOutfitId>("none");

/** The outfit every Pogo below the nearest provider wears. */
export const usePogoOutfit = (): PogoOutfitId => useContext(PogoOutfitContext);
