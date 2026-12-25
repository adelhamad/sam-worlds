// "Lesson complete!", first lesson of the day: one short line saying that Pogo
// is happy because Sam came — the other half of "Pogo misses you".
import { gladLine } from "../../../engine/quests/motivator";
import { Icon } from "../../../ui/icons/Icon";
import "./glad-line.css";

export function GladLine({ seed }: { seed: number }) {
  return (
    <p className="tl-glad" data-testid="glad-line">
      <Icon name="heart" size="1.15em" className="tl-glad-heart" /> {gladLine(seed)}
    </p>
  );
}
