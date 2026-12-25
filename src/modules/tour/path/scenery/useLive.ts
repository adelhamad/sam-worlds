import { useEffect, type RefObject } from "react";

/**
 * Marks every `[data-live]` inside `root` with `data-on` while it is on
 * screen. The stylesheets keep anything without `data-on` paused, so nothing
 * animates where nobody can see it.
 */
export function useLive(root: RefObject<HTMLElement | null>, ...when: unknown[]) {
  const key = when.join("|");
  useEffect(() => {
    const items = root.current?.querySelectorAll<HTMLElement>("[data-live]") ?? [];
    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => { item.dataset.on = ""; });
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) target.toggleAttribute("data-on", isIntersecting);
    }, { rootMargin: "70px" });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [root, key]);
}
