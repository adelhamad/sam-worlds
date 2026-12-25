/** The device asks for less motion: no particles, no flights, no count-ups. */
export function reducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
