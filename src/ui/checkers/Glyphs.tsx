// Tiny inline icons for the checkers board and widgets (no icon font, no
// emoji: they must look the same on every tablet). Prefix `ckg`.
interface GlyphProps {
  className?: string;
  size?: number;
}

function box(size: number | undefined) {
  return size === undefined ? undefined : { width: size, height: size };
}

/** The collectable star. */
export function StarGlyph({ className = "", size }: GlyphProps) {
  return (
    <svg className={`ckg ckg-star ${className}`} viewBox="0 0 48 48" style={box(size)} aria-hidden="true" focusable="false">
      <path className="ckg-star-body" d="M24 5.5 29.4 17l12.5 1.6-9.2 8.7 2.4 12.4L24 33.6l-11.1 6.1 2.4-12.4-9.2-8.7L18.6 17Z" />
      <path className="ckg-star-shine" d="M17 21.5 Q 18.5 16.5 23 14" />
    </svg>
  );
}

export function TickGlyph({ className = "", size }: GlyphProps) {
  return (
    <svg className={`ckg ckg-stroke ${className}`} viewBox="0 0 24 24" style={box(size)} aria-hidden="true" focusable="false">
      <path d="M5.5 12.5 10 17 18.5 7.5" />
    </svg>
  );
}

export function CrossGlyph({ className = "", size }: GlyphProps) {
  return (
    <svg className={`ckg ckg-stroke ${className}`} viewBox="0 0 24 24" style={box(size)} aria-hidden="true" focusable="false">
      <path d="M7 7 17 17 M17 7 7 17" />
    </svg>
  );
}

/** A target ring with a centre dot — "jump this". */
export function AimGlyph({ className = "", size }: GlyphProps) {
  return (
    <svg className={`ckg ckg-stroke ${className}`} viewBox="0 0 24 24" style={box(size)} aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="7.5" />
      <path d="M12 2v4 M12 18v4 M2 12h4 M18 12h4" />
    </svg>
  );
}
