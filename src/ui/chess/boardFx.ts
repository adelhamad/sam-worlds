// The little one-shot effects both boards share (chess and checkers): dust when
// a piece lands, the faint trail behind a slider, and the frames of a move.
// Everything is a short Web Animation on transform / opacity, drawn into the
// board's effects layer (an element React leaves empty) and removed when done.

export function reducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Centre of a square, in percent of the board. */
function centre(sq: number, size: number): { x: number; y: number } {
  return { x: (((sq % size) + 0.5) / size) * 100, y: ((Math.floor(sq / size) + 0.5) / size) * 100 };
}

function spawn(layer: HTMLElement, className: string, style: Partial<CSSStyleDeclaration>): HTMLElement {
  const el = document.createElement("i");
  el.className = className;
  Object.assign(el.style, style);
  layer.appendChild(el);
  return el;
}

function playOnce(el: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions): void {
  const anim = el.animate(frames, { fill: "both", ...options });
  anim.onfinish = () => el.remove();
}

/** Puffs that roll out along the ground from a piece's foot. */
export function dust(layer: HTMLElement, size: number, sq: number, delay: number, puffs = 6): void {
  const { x, y } = centre(sq, size);
  const cell = 100 / size;
  const puff = cell * 0.22;
  for (let i = 0; i < puffs; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const reach = 120 + Math.floor(i / 2) * 62;
    const el = spawn(layer, "bfx-dust", {
      left: `${x - puff / 2}%`, top: `${y + cell * 0.36 - puff / 2}%`, width: `${puff}%`, height: `${puff}%`,
    });
    playOnce(el, [
      { transform: `translate(${side * 60}%, 0) scale(0.4)`, opacity: 0 },
      { transform: `translate(${side * reach * 0.6}%, ${-10 - i * 5}%) scale(1)`, opacity: 0.9, offset: 0.3 },
      { transform: `translate(${side * reach}%, ${-26 - i * 9}%) scale(1.35)`, opacity: 0 },
    ], { duration: 420 + i * 25, delay, easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" });
  }
}

/** A soft streak from square to square, left behind by a piece that slides. */
export function streak(layer: HTMLElement, size: number, from: number, to: number, ms: number): void {
  const a = centre(from, size);
  const b = centre(to, size);
  const cell = 100 / size;
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  const el = spawn(layer, "bfx-streak", {
    left: `${a.x}%`, top: `${a.y + cell * 0.02}%`, width: `${Math.hypot(b.x - a.x, b.y - a.y)}%`, height: `${cell * 0.5}%`,
  });
  const turn = `translateY(-50%) rotate(${angle}rad)`;
  playOnce(el, [
    { transform: `${turn} scaleX(0.02)`, opacity: 0.9 },
    { transform: `${turn} scaleX(1)`, opacity: 0.75, offset: 0.55 },
    { transform: `${turn} scaleX(1) scaleY(0.3)`, opacity: 0 },
  ], { duration: ms * 1.7, easing: "cubic-bezier(0.35, 0, 0.3, 1)" });
}

/**
 * What the art does while the piece travels for `ms` out of `total`. The last
 * frame is left out on purpose: the piece eases into whatever look the
 * stylesheet gives it next (resting, or lifted because it is still in hand).
 */
export function slideFrames(ms: number, total: number, lean: number): Keyframe[] {
  const land = ms / total;
  return [
    { transform: "translateY(-8%) rotate(0deg) scale(1.08)", offset: 0 },
    { transform: `translateY(-11%) rotate(${lean}deg) scale(1.1)`, offset: land * 0.45 },
    { transform: `translateY(-8%) rotate(${-lean * 0.5}deg) scale(1.07)`, offset: land * 0.88 },
    { transform: "translateY(0) rotate(0deg) scale(1.13, 0.84)", offset: land + (1 - land) * 0.25 },
    { transform: "translateY(-2%) rotate(0deg) scale(0.96, 1.06)", offset: land + (1 - land) * 0.62 },
  ];
}

export function hopFrames(ms: number, total: number, lean: number): Keyframe[] {
  const land = ms / total;
  return [
    { transform: "translateY(0) rotate(0deg) scale(1.1, 0.86)", offset: 0, easing: "cubic-bezier(0.2, 0.7, 0.5, 1)" },
    { transform: `translateY(-62%) rotate(${lean}deg) scale(1.2)`, offset: land * 0.5, easing: "cubic-bezier(0.5, 0, 0.8, 0.4)" },
    { transform: "translateY(0) rotate(0deg) scale(1.02, 1.04)", offset: land * 0.97 },
    { transform: "translateY(0) rotate(0deg) scale(1.2, 0.76)", offset: land + (1 - land) * 0.28 },
    { transform: "translateY(-5%) rotate(0deg) scale(0.94, 1.09)", offset: land + (1 - land) * 0.64 },
  ];
}

/** Set down by hand: it was already carried there, so only the squash. */
export const SET_DOWN: Keyframe[] = [
  { transform: "translateY(-10%) scale(1.18)", offset: 0 },
  { transform: "translateY(0) scale(1.18, 0.78)", offset: 0.42 },
  { transform: "translateY(-3%) scale(0.94, 1.08)", offset: 0.72 },
];

/** The shadow of a hopping piece shrinks away from it, then snaps back. */
export function hopShadow(ms: number, total: number): Keyframe[] {
  const land = ms / total;
  return [
    { transform: "translate(0, 0) scale(1)", opacity: 1, offset: 0 },
    { transform: "translate(16%, 14%) scale(0.66)", opacity: 0.55, offset: land * 0.5 },
    { transform: "translate(0, 0) scale(1.12)", opacity: 1, offset: land },
  ];
}

export const NOT_THERE: Keyframe[] = [
  { transform: "translateX(0) rotate(0deg)" }, { transform: "translateX(-8%) rotate(-5deg)" }, { transform: "translateX(7%) rotate(4deg)" },
  { transform: "translateX(-4%) rotate(-2deg)" }, { transform: "translateX(0) rotate(0deg)" },
];

const SHUFFLES: Keyframe[][] = [
  // a little step from foot to foot
  [
    { transform: "rotate(0deg)" }, { transform: "translate(-3%, -3%) rotate(-5deg)" }, { transform: "rotate(0deg)" },
    { transform: "translate(3%, -3%) rotate(5deg)" }, { transform: "rotate(0deg)" },
  ],
  // a stretch
  [{ transform: "scale(1)" }, { transform: "scale(1.07, 0.92)" }, { transform: "scale(0.95, 1.08)" }, { transform: "scale(1)" }],
];

/** One resting piece comes alive for a moment; one with an eye may just blink. */
export function fidget(piece: Element): void {
  const eye = piece.querySelector(".pc-dot");
  if (eye && Math.random() < 0.7) {
    eye.animate([{ transform: "scaleY(1)" }, { transform: "scaleY(0.1)" }, { transform: "scaleY(1)" }], { duration: 190, iterations: 2 });
    return;
  }
  const frames = SHUFFLES[Math.floor(Math.random() * SHUFFLES.length)];
  piece.querySelector(".bfx-body")?.animate(frames, { duration: 620, easing: "ease-in-out" });
}
