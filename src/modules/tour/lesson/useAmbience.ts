// The quiet sound bed of a course while its lesson is open: `useAmbience(worldId)`.
// Courses without a bed stay as they are. It sounds only while the music is on.
import { useEffect } from "react";
import { ambienceOf, startAmbience, stopAmbience } from "../../../engine/feedback/ambience";

export function useAmbience(worldId: string): void {
  useEffect(() => {
    const kind = ambienceOf(worldId);
    if (!kind) return undefined;
    startAmbience(kind);
    return stopAmbience;
  }, [worldId]);
}
