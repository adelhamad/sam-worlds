// Which costume Pogo wears in which course. An outfit is chosen by id only; the
// drawings are listed in wardrobe.ts.

export type PogoOutfitId =
  | "none" // his own orange scout scarf
  | "explorer" // Fossil Hunters: hat, red neckerchief, little brush
  | "spy" // Spy School: tilted fedora, raised collar, dark glasses
  | "royal" // Chess Camp: small crown and cape
  | "checkers" // Checkers Club: striped scarf
  | "coder" // Code Lab: round goggles
  | "timekeeper" // Tick Tock: bow tie and pocket watch
  | "traveller" // World Tour: backpack and camera
  | "vest" // Yalla Arabic: embroidered vest
  | "breton"; // Bonjour French: striped shirt and a small scarf

export const OUTFIT_IDS: PogoOutfitId[] = [
  "none", "explorer", "spy", "royal", "checkers", "coder", "timekeeper", "traveller", "vest", "breton",
];

/** Keyed by `Course.id` (src/content/courses.ts). */
const OUTFIT_BY_COURSE: Record<string, PogoOutfitId> = {
  tour: "traveller",
  chess: "royal",
  checkers: "checkers",
  code: "coder",
  tick: "timekeeper",
  fossil: "explorer",
  spy: "spy",
  arabic: "vest",
  french: "breton",
};

/** The costume of a course; a course without one leaves Pogo in his own scarf. */
export function outfitOfCourse(courseId: string | null | undefined): PogoOutfitId {
  return (courseId && OUTFIT_BY_COURSE[courseId]) || "none";
}

/** On the tiny head a hat lifts the antenna: it starts at the hat's top. */
export const wearsHat = (id: PogoOutfitId): boolean => id === "explorer" || id === "spy" || id === "royal";
