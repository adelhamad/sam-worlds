/** The scene and three.js live in their own file, fetched on first use. */
export const loadScene = () => import("./PrintScene");

/** Fetches the 3D code ahead of time (e.g. while a show's title is on screen). */
export function preloadPrint3d() {
  void loadScene().catch(() => undefined);
}
