// What every workbench needs: the number of amber lamps, and nothing lost when he leaves.
import { useDeferredValue, useEffect, useState } from "react";
import type { DesignReport } from "../../../../engine/print/designCheck";

/** How many lamps would be amber, once the finger rests (the check takes a moment). `check` must be a fixed function. */
export function useAmber<T>(design: T, check: (design: T) => DesignReport): number {
  const [count, setCount] = useState(0);
  const calm = useDeferredValue(design);
  useEffect(() => {
    const timer = setTimeout(() => setCount(check(calm).lamps.filter((lamp) => !lamp.ok).length), 260);
    return () => clearTimeout(timer);
  }, [calm, check]);
  return count;
}

/** Nothing he made may be lost when he leaves or the tablet goes to sleep. */
export function useKeepSafe(flush: () => void) {
  useEffect(() => {
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", flush);
      flush();
    };
  }, [flush]);
}
