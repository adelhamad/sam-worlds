// "The end!" — the ticket for watching a show to its end: once per show, always
// the same few Star Dust (already paid when this appears). Moves on by itself.
import { useEffect, useRef } from "react";
import { tourSfx } from "../../../engine/feedback/tourSfx";
import { SHOW } from "../../../strings/show";
import { Icon } from "../../../ui/icons/Icon";
import { Pogo } from "../../../ui/tour/Pogo";
import "./ticket.css";

const STAY_MS = 2600;

export function FilmTicket({ title, dust, onDone }: { title: string; dust: number; onDone: () => void }) {
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; });
  useEffect(() => {
    let left = false;
    const leave = () => {
      if (left) return;
      left = true;
      done.current();
    };
    tourSfx.stamp();
    const ting = window.setTimeout(() => tourSfx.dust(), 650);
    const id = window.setTimeout(leave, STAY_MS);
    // A tap hurries it along, but not the very tap that ended the show.
    const ready = window.setTimeout(() => window.addEventListener("pointerdown", leave), 500);
    if (import.meta.env.DEV) window.addEventListener("show-end", leave);
    return () => {
      [ting, id, ready].forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener("pointerdown", leave);
      window.removeEventListener("show-end", leave);
    };
  }, []);
  return (
    <section className="sh sh-end" data-testid="show-ticket" role="status">
      <Pogo mood="cheer" size={150} />
      <h2 className="sh-end-title">{SHOW.theEnd}</h2>
      <div className="sh-ticket">
        <span className="sh-ticket-main">
          <small>{SHOW.ticket}</small>
          <strong>{title}</strong>
        </span>
        <span className="sh-ticket-stub">+{dust}<Icon name="dust" size={30} /></span>
      </div>
    </section>
  );
}
