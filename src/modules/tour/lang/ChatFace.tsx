// A person in the chat, alive: blinks, tilts their head while they type, moves
// their mouth while their line is heard, and lights up when Sam's message
// arrives. The look is about GETTING a message, never about it being right.
// The drawing is the shared <Avatar>; chat-face.css moves its parts.
import { Avatar } from "../../../ui/lang/Avatar";

export type ChatLook = "calm" | "typing" | "talk" | "joy";

const HEART = "M0 5 C-7 0 -5.5 -6 -2.4 -5.4 C-1 -5.2 -0.3 -4.2 0 -3.2 C0.3 -4.2 1 -5.2 2.4 -5.4 C5.5 -6 7 0 0 5 Z";

export function ChatFace({ who, size, look, hearts = false }: { who: string; size: number; look: ChatLook; hearts?: boolean }) {
  return (
    <span className={`lxc-face is-${look}`}>
      <Avatar who={who} size={size} className="lxc-avatar" />
      {hearts && look === "joy" && (
        <span className="lxc-hearts" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <svg key={i} viewBox="-8 -8 16 16"><path d={HEART} fill="#ff7fa8" stroke="#16123a" strokeWidth="1.5" strokeLinejoin="round" /></svg>
          ))}
        </span>
      )}
    </span>
  );
}

/** The message leaving: a paper plane crosses the thread with two wind lines. */
export function SentPlane() {
  return (
    <span className="lxc-sky" aria-hidden="true">
      <span className="lxc-plane">
        <svg viewBox="0 0 64 44">
          <path d="M44 14h18M48 24h14M46 34h12" fill="none" stroke="#c9bbff" strokeWidth="3" strokeLinecap="round" />
          <path d="M3 20 L42 4 L34 38 L22 28 Z" fill="#fff" stroke="#16123a" strokeWidth="3" strokeLinejoin="round" />
          <path d="M42 4 L22 28 L20 38 L27 32" fill="#c9bbff" stroke="#16123a" strokeWidth="3" strokeLinejoin="round" />
        </svg>
      </span>
    </span>
  );
}
