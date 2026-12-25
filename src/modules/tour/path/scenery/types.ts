// A course's scenery: drawn data only. Scenery.tsx lays it out, moves it with
// the scroll and decides what may animate. Adding a place = one Scene.
import type { ReactNode } from "react";

/** One strip of land that slides sideways as the path scrolls. Its art must tile. */
export interface SceneLayer {
  id: string;
  /** Sideways px per scrolled px: far strips crawl, near ones stroll. */
  speed: number;
  /** Art units (px at scale 1): width of one tile and its height. */
  tile: number;
  height: number;
  /** SVG content of one tile, in art units. */
  art: ReactNode;
  /** <Mover>s placed on the tile, in art units. */
  movers?: ReactNode;
}

/** A drawing that stands beside the trail, one per unit. Art box: LANDMARK_W x LANDMARK_H. */
export interface Landmark {
  art: ReactNode;
  movers?: ReactNode;
}

export interface Scene {
  /** CSS background at the start of the course, and the one it fades to at the end. */
  sky: string;
  late: string;
  /** Sun, moon, clouds and whatever flies past. */
  aloft: ReactNode;
  layers: SceneLayer[];
  landmarks: Landmark[];
  /** Small drawings (48 x 48) that sit on the unit banners, in turn. */
  ornaments: ReactNode[];
}

export const LANDMARK_W = 200;
export const LANDMARK_H = 170;
