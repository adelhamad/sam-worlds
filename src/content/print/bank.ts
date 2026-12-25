// Print Lab — Course Kit templates mixed into its lessons (docs/COURSE_KIT.md §1.3).
import type { KitTemplate } from "../../engine/kit/types";

export const PRINT_BANK: KitTemplate[] = [
  { id: "stub", kind: "pick", prompt: "", explain: "", right: [], wrong: [] },
];

/** Templates by id. */
export function printKit(...ids: string[]): KitTemplate[] {
  return ids.flatMap((id) => PRINT_BANK.filter((template) => template.id === id));
}
