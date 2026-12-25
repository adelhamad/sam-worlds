// The camera shutter over the desk: close, swap what lies on the desk while
// nobody can see it, open again. One run at a time.
import { useCallback, useRef, useState } from "react";
import { spySfx } from "../../../../engine/feedback/spySfx";
import { reducedMotion, useTimers } from "../../exercises/shared";

const SWAP_MS = 400;
const OPEN_MS = 520;
const DONE_MS = 900;

export function useShutter(silent = false) {
  const later = useTimers();
  const running = useRef(false);
  const [shut, setShut] = useState(false);
  const [busy, setBusy] = useState(false);

  const run = useCallback((swap: () => void) => {
    if (running.current) return;
    const pace = reducedMotion() ? 0.4 : 1;
    running.current = true;
    setBusy(true);
    setShut(true);
    if (!silent) spySfx.shutter();
    later(swap, SWAP_MS * pace);
    later(() => setShut(false), OPEN_MS * pace);
    later(() => { running.current = false; setBusy(false); }, DONE_MS * pace);
  }, [later, silent]);

  return { shut, busy, run };
}
