import { useEffect, useState, type RefObject } from "react";
import { prefersReducedMotion } from "../hooks";

interface Frame {
  width: number;
  height: number;
  /** Screen px per art unit, so the land fills a like share of every screen. */
  scale: number;
}

function readFrame(): Frame {
  const { innerWidth: width, innerHeight: height } = window;
  const scale = Math.round(Math.max(0.5, Math.min(1.3, height / 900)) * 100) / 100;
  return { width, height, scale };
}

/** The size the scenery is drawn for. Ignores the small jumps of a hiding address bar. */
export function useSceneFrame(): Frame {
  const [frame, setFrame] = useState(readFrame);
  useEffect(() => {
    const onResize = () => setFrame((old) => {
      const next = readFrame();
      return next.width === old.width && Math.abs(next.height - old.height) < 130 ? old : next;
    });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return frame;
}

/** Slides the strips (and fades the sky on) with the page scroll: one transform per strip per frame. */
export function useParallax(root: RefObject<HTMLElement | null>, scale: number) {
  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return undefined;
    const strips = [...el.querySelectorAll<HTMLElement>("[data-speed]")].map((node) => ({
      node,
      speed: Number(node.dataset.speed),
      tile: Number(node.dataset.tile),
      depth: Number(node.dataset.depth),
    }));
    const late = el.querySelector<HTMLElement>("[data-late]");
    let frame = 0;
    const paint = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const along = Math.min(1, y / Math.max(1, document.documentElement.scrollHeight - window.innerHeight));
      for (const { node, speed, tile, depth } of strips) {
        const x = -((y * speed) % tile);
        const rise = (0.5 - along) * 14 * depth * scale;
        node.style.transform = `translate3d(${x.toFixed(1)}px, ${rise.toFixed(1)}px, 0)`;
      }
      if (late) late.style.opacity = along.toFixed(2);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(paint); };
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [root, scale]);
}
