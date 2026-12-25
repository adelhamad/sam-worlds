// What a right answer throws in the air, per course: little drawn shapes (one
// path each, in a 24 x 24 box) and their colours. A course that is not listed
// gets stars in its own hue, so a new course needs nothing here.
import type { ConfettiShape } from "../../../ui/tour/Confetti";

/** A closed star / cog outline: `points` tips between two radii around (12, 12). */
function ringPath(points: number, outer: number, inner: number, tip = 0): string {
  const at = (radius: number, turn: number) => {
    const angle = turn * Math.PI * 2 - Math.PI / 2;
    return `${(12 + Math.cos(angle) * radius).toFixed(2)} ${(12 + Math.sin(angle) * radius).toFixed(2)}`;
  };
  const spots = Array.from({ length: points }, (_, i) => {
    const mid = i / points;
    const outerSpots = tip > 0 ? [at(outer, mid - tip), at(outer, mid + tip)] : [at(outer, mid)];
    const half = mid + 0.5 / points;
    return [...outerSpots, ...(tip > 0 ? [at(inner, half - tip), at(inner, half + tip)] : [at(inner, half)])];
  });
  return `M${spots.flat().join("L")}Z`;
}

const PATHS = {
  star: ringPath(5, 11, 5.2),
  star8: ringPath(8, 11, 7.4),
  cog: ringPath(8, 11, 7.6, 0.026),
  spark: "M12 1c1.2 6.6 4.4 9.8 11 11-6.6 1.2-9.8 4.4-11 11-1.2-6.6-4.4-9.8-11-11 6.6-1.2 9.8-4.4 11-11z",
  bone: "M6.2 9.2a3 3 0 1 0-4 2.8 3 3 0 1 0 4 2.8h11.6a3 3 0 1 0 4-2.8 3 3 0 1 0-4-2.8z",
  tooth: "M4.5 5c4-2.4 11-2.4 15 0-.8 7-4 13-7.5 16.5C8.5 18 5.3 12 4.5 5z",
  grain: "M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 1 0 0-9z",
  chip: "M6 9.5l7-4 6 6-4 7.5-8-2z",
  gem: "M6.5 4h11L22 9.5 12 21 2 9.5z",
  pawn: "M12 2.5a4.2 4.2 0 0 1 2.7 7.4c.5 3.8 1.8 6 3.9 8.1v3.5H5.4V18c2.1-2.1 3.4-4.3 3.9-8.1A4.2 4.2 0 0 1 12 2.5z",
  disc: "M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18z",
  crown: "M3 7l5 4.5L12 4l4 7.5L21 7l-1.8 12H4.8z",
  block: "M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z",
  chevron: "M18 2.5H9.5L2.5 12l7 9.5H18L11 12z",
  leaf: "M4 20C3 10 9 3 21 3c0 12-7 18-17 17z",
  heart: "M12 21C5 15.5 2 12 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 4-3 7.5-10 13z",
  bubble: "M6 4h12a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-5l-5 5v-5H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z",
} as const;

export type BackdropKind =
  | "globe" | "board" | "discs" | "grid" | "clock" | "strata" | "blueprint" | "lattice" | "petals" | "stars";

export interface LessonTheme {
  backdrop: BackdropKind;
  /** The flash and the ring of a burst. */
  glow: string;
  shapes: ConfettiShape[];
}

const shape = (name: keyof typeof PATHS, ...colors: string[]): ConfettiShape => ({ d: PATHS[name], colors });
const GOLD_STAR = shape("star", "#ffd166", "#fff3c4");

const THEMES: Record<string, LessonTheme> = {
  tour: { backdrop: "globe", glow: "#9cc6ff", shapes: [GOLD_STAR, shape("leaf", "#7bdc4a", "#4fb84a"), shape("disc", "#6ea8ff", "#ff86b3")] },
  chess: { backdrop: "board", glow: "#ffe09a", shapes: [GOLD_STAR, shape("pawn", "#f4ead2", "#b7a3ff"), shape("block", "#8b6cff", "#ffb454")] },
  checkers: { backdrop: "discs", glow: "#ffc2a8", shapes: [GOLD_STAR, shape("disc", "#ff7a59", "#f4ead2"), shape("crown", "#ffd166")] },
  code: { backdrop: "grid", glow: "#b6f5cf", shapes: [GOLD_STAR, shape("block", "#5fd68b", "#8b6cff"), shape("chevron", "#ffb454", "#ff86b3")] },
  tick: { backdrop: "clock", glow: "#ffe09a", shapes: [GOLD_STAR, shape("cog", "#ffb454", "#b7a3ff"), shape("disc", "#ff86b3", "#7bdc4a")] },
  fossil: { backdrop: "strata", glow: "#ffd9a0", shapes: [shape("bone", "#fff4dc", "#f3dfb6"), shape("grain", "#e8b26a", "#f6cf8e"), shape("chip", "#c98a4b", "#e0a35c"), shape("tooth", "#fff4dc")] },
  spy: { backdrop: "blueprint", glow: "#cfe4ff", shapes: [shape("spark", "#ffd166", "#ffffff"), shape("gem", "#ff6fa5", "#8b6cff", "#7bdc4a"), shape("spark", "#b7d6ff", "#ffb454")] },
  arabic: { backdrop: "lattice", glow: "#ffe09a", shapes: [shape("star8", "#ffd166", "#ff9f6e"), shape("bubble", "#8b6cff", "#7bdc4a"), shape("spark", "#fff3c4")] },
  french: { backdrop: "petals", glow: "#ffd3e4", shapes: [GOLD_STAR, shape("heart", "#ff86b3", "#ff6f6f"), shape("bubble", "#6ea8ff", "#f2f6ff")] },
};

export function lessonTheme(courseId: string, hue: string): LessonTheme {
  return THEMES[courseId] ?? { backdrop: "stars", glow: hue, shapes: [GOLD_STAR, shape("spark", hue, "#ffffff"), shape("disc", hue, "#8b6cff")] };
}
