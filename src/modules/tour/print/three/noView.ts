// Safe views: one that does nothing (no 3D on this device), and a guard round
// a real one, so that a late call after the scene is gone simply does nothing.
import type { PrintViewHandle } from "./api";

const nothing = () => {};
const soon = () => Promise.resolve();

export const NO_VIEW: PrintViewHandle = {
  setModel: nothing, removeModel: nothing, moveModel: soon, tipModel: soon, setCut: nothing, printTo: soon, setPlane: nothing,
  setNozzle: soon, setHeat: nothing, drawLine: soon, clearLines: nothing, setStar: nothing, glow: nothing, setAxes: nothing,
  lookAt: soon, shake: nothing, hop: nothing, celebrate: nothing,
};

export function guard(scene: PrintViewHandle): { handle: PrintViewHandle; close: () => void } {
  let open = true;
  const handle = Object.fromEntries((Object.keys(NO_VIEW) as Array<keyof PrintViewHandle>).map((name) => {
    const real = scene[name].bind(scene) as (...args: unknown[]) => unknown;
    const none = NO_VIEW[name] as (...args: unknown[]) => unknown;
    return [name, (...args: unknown[]) => (open ? real(...args) : none(...args))];
  })) as unknown as PrintViewHandle;
  return { handle, close: () => { open = false; } };
}
