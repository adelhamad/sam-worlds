// A sort group swallows a card: the class replays the gulp on every card.
import { useState } from "react";

/** The gulp animation: `gulp(id)` when a card goes in, `gulpClass(id)` on the bucket. */
export function useGulp(): { gulp: (id: string) => void; gulpClass: (id: string) => string } {
  const [last, setLast] = useState<{ id: string; n: number } | null>(null);
  return {
    gulp: (id) => setLast((now) => ({ id, n: (now?.n ?? 0) + 1 })),
    gulpClass: (id) => (last?.id === id ? `is-gulp-${last.n % 2}` : ""),
  };
}
