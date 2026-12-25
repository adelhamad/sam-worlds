// A number fact in words.
import type { SafeFact } from "../../../../engine/mech/spy-safe/clues";
import { SPYSAFE } from "../../../../strings/mech/spy-safe";

export function factText(fact: SafeFact, dials: number): string {
  switch (fact.kind) {
    case "sum": return SPYSAFE.facts.sum(fact.total);
    case "bigger": return SPYSAFE.facts.bigger(fact.a, fact.b, dials);
    default: return SPYSAFE.facts[fact.kind](fact.pos, dials);
  }
}
