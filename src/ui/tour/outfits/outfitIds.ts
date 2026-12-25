// Which costume Pogo wears in which course. An outfit is chosen by id only; the
// drawings are listed in wardrobe.ts.

export type PogoOutfitId =
  | "none" // his own orange scout scarf
  | "royal" // Chess Camp: small crown and cape
  | "checkers" // Checkers Club: striped scarf
  | "coder" // Code Lab: round goggles
  | "timekeeper" // Tick Tock: bow tie and pocket watch
  | "traveller" // World Tour: backpack and camera
  | "vest" // Yalla Arabic: embroidered vest
  | "breton" // Bonjour French: striped shirt and a small scarf
  | "maker"; // Print Lab: work apron and safety glasses

export const OUTFIT_IDS: PogoOutfitId[] = [
  "none", "royal", "checkers", "coder", "timekeeper", "traveller", "vest", "breton", "maker",
];

/** Keyed by `Course.id` (src/content/courses.ts). */
const OUTFIT_BY_COURSE: Record<string, PogoOutfitId> = {
  tour: "traveller",
  chess: "royal",
  checkers: "checkers",
  code: "coder",
  tick: "timekeeper",
  arabic: "vest",
  french: "breton",
  print: "maker",
};

/** The costume of a course; a course without one leaves Pogo in his own scarf. */
export function outfitOfCourse(courseId: string | null | undefined): PogoOutfitId {
  return (courseId && OUTFIT_BY_COURSE[courseId]) || "none";
}

/** On the tiny head a hat lifts the antenna: it starts at the hat's top. */
export const wearsHat = (id: PogoOutfitId): boolean => id === "royal";
