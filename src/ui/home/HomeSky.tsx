// The calm night behind the home: two sheets of stars and a few toy shapes
// that drift very slowly. Fixed to the screen, so only a handful of layers move
// however long the page is.
import { Icon } from "../icons/Icon";

export function HomeSky() {
  return (
    <div className="home-sky" aria-hidden="true">
      <span className="sky-stars is-far" />
      <span className="sky-stars is-near" />
      <span className="sky-thing is-1"><Icon name="planet" size={74} /></span>
      <span className="sky-thing is-2"><Icon name="gem" size={40} /></span>
      <span className="sky-thing is-3"><Icon name="rocket" size={52} /></span>
      <span className="sky-thing is-4"><Icon name="moon" size={56} /></span>
    </div>
  );
}
