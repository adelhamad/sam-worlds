// "Which one is it?" in a show: a tap on the right card is the end of the game,
// any other card just shakes its head and may be tapped again.
import { useState } from "react";
import { tourSfx } from "../../../engine/feedback/tourSfx";

export interface PickCard<T> {
  /** The card tapped last, and how often a card was tapped (replays the shake). */
  tapped: { id: T; n: number } | null;
  found: boolean;
  tap: (id: T) => void;
  /** "is-found", "is-no" or "" for a card. */
  look: (id: T) => string;
}

export function usePickCard<T>(right: T, onFound: () => void): PickCard<T> {
  const [tapped, setTapped] = useState<{ id: T; n: number } | null>(null);
  const found = tapped?.id === right;
  return {
    tapped, found,
    tap: (id) => {
      if (found) return;
      setTapped({ id, n: (tapped?.n ?? 0) + 1 });
      if (id === right) onFound();
      else tourSfx.nudge();
    },
    look: (id) => {
      if (tapped?.id !== id) return "";
      return found ? "is-found" : "is-no";
    },
  };
}
