// The way into the studio, on top of Print Lab's path: his own pieces on a
// little stage and one big button. Once the card has scrolled away, a small
// round one stays in the corner.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { sfx, unlockAudio } from "../../../../engine/feedback/audio";
import { STUDIO } from "../../../../strings/print/studio";
import { Icon } from "../../../../ui/icons/Icon";
import { DrawnPiece } from "./Drawn";
import "./studioCard.css";
import { useShelf } from "./useStudio";

const S = STUDIO.card;
const PATH = "/print/studio";
const go = () => { unlockAudio(); sfx.tap(); };

export function StudioCard() {
  const card = useRef<HTMLAnchorElement>(null);
  const [away, setAway] = useState(false);
  const shelf = useShelf();
  const fresh = shelf.filter((item) => item.open && !item.mine && item.piece !== "pawn").pop();
  const tall = Math.max(...shelf.map((item) => item.design.tall)) + 4;
  const best = [...shelf].reverse().find((item) => item.open) ?? shelf[0];

  useEffect(() => {
    const node = card.current;
    if (!node) return undefined;
    const seen = new IntersectionObserver(([entry]) => setAway(!entry.isIntersecting));
    seen.observe(node);
    return () => seen.disconnect();
  }, []);

  return (
    <>
      <Link to={PATH} className="pl-sc" ref={card} onClick={go} data-testid="studio-card">
        <span className="pl-sc-stage" aria-hidden="true">
          {shelf.map((item) => (
            <span key={item.piece} className={item.open ? "is-open" : ""}><DrawnPiece design={item.design} shadow={!item.open} room={[item.design.foot + 6, tall]} /></span>
          ))}
        </span>
        <span className="pl-sc-text">
          <small>{S.kicker}</small>
          <strong>{STUDIO.title}</strong>
          <span>{fresh ? S.fresh(fresh.piece) : S.line}</span>
        </span>
        <span className="tbtn tbtn-go pl-sc-go"><Icon name="cube" size={26} />{S.go}</span>
      </Link>
      {away && (
        <Link to={PATH} className="pl-sc-float" aria-label={S.float} onClick={go} data-testid="studio-float">
          <DrawnPiece design={best.design} />
          {fresh && <i aria-hidden="true" />}
        </Link>
      )}
    </>
  );
}
