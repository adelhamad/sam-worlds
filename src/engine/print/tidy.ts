// Pulls saved numbers and choices back inside what the studio's controls allow. Pure.
export const STUDIO_COLORS = ["violet", "coral", "gold", "mint", "sky", "white", "night"] as const;
export type StudioColor = (typeof STUDIO_COLORS)[number];

export interface Range { min: number; max: number; step: number }

export function within(value: unknown, { min, max, step }: Range, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value / step) * step));
}

export const oneOf = <T extends string>(value: unknown, list: readonly T[], fallback: T): T =>
  (list as readonly unknown[]).includes(value) ? value as T : fallback;
