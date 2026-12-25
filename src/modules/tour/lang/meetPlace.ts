// Where Pogo stands on the opening slides: the topic most of the lesson's new
// phrases belong to (Phrase.topic) picks the place; a lesson without topics
// (letters) uses the language's own favourite place.
import type { LangCode, LangParams } from "../../../engine/lang/types";

export type Place = "kitchen" | "cafe" | "street" | "playground";

const PLACES: Record<string, Place> = {
  food: "kitchen", family: "kitchen", home: "kitchen", visit: "kitchen", want: "kitchen", did: "kitchen", thing: "kitchen", phone: "kitchen", clothes: "kitchen",
  polite: "cafe", saying: "cafe",
  greeting: "street", shop: "street", place: "street", time: "street", number: "street", school: "street", weather: "street", me: "street",
  play: "playground", action: "playground", feeling: "playground", colour: "playground", body: "playground", animal: "playground", nature: "playground",
};
/** Good manners belong at Teta's table in one course, at the café in the other. */
const OWN: Record<LangCode, Record<string, Place>> = {
  ar: { polite: "kitchen", saying: "kitchen" },
  fr: { food: "cafe" },
};
const HOME: Record<LangCode, Place> = { ar: "kitchen", fr: "cafe" };

export function placeOf({ lang, teach }: Pick<LangParams, "lang" | "teach">): Place {
  const votes = new Map<Place, number>();
  let best = HOME[lang];
  for (const { topic } of teach) {
    const place = topic ? OWN[lang][topic] ?? PLACES[topic] : undefined;
    if (!place) continue;
    votes.set(place, (votes.get(place) ?? 0) + 1);
    if (!votes.has(best) || (votes.get(place) ?? 0) > (votes.get(best) ?? 0)) best = place;
  }
  return best;
}
