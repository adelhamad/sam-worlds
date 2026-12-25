// Dresses every <Pogo>, <PogoHead> and <PogoSay> inside it. Screens wrap once at
// the top; nothing has to be passed down.
import type { ReactNode } from "react";
import { PogoOutfitContext } from "./outfitContext";
import { outfitOfCourse, type PogoOutfitId } from "./outfitIds";

export function PogoOutfit({ id, children }: { id: PogoOutfitId; children: ReactNode }) {
  return <PogoOutfitContext.Provider value={id}>{children}</PogoOutfitContext.Provider>;
}

/** The same, by course: `<PogoWardrobe course={course.id}>`. */
export function PogoWardrobe({ course, children }: { course: string | null | undefined; children: ReactNode }) {
  return <PogoOutfit id={outfitOfCourse(course)}>{children}</PogoOutfit>;
}
