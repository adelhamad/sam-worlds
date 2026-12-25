// Which lesson shows (the films lessons open with) Sam has watched. Rides the
// SettingsRow like the tour state: no Dexie schema bump, mirrored in the backup.
import { db, logEvent } from "../engine/save/db";
import { courseById } from "../content/courses";
import { persistSettings } from "./settings";
import type { GameStore } from "./store";

type Set = (partial: Partial<GameStore>) => void;
type Get = () => GameStore;

export type ShowMark = "seen" | "skipped";

/** Star Dust for watching a show to its end, once per show (the "film ticket"). */
export const SHOW_TICKET_DUST = 5;

export interface ShowsSlice {
  /** Stage id → watched to the end, or left early. Missing = never opened. */
  shows: Record<string, ShowMark>;
  /** Parent switch: a plain Skip button on first showings too. */
  showsMaySkip: boolean;
  /** Remember how a show ended ("seen" never turns back). Returns the Star Dust paid. */
  markShow: (stageId: string, how: ShowMark) => number;
  // Parent controls
  setShowsMaySkip: (on: boolean) => void;
  /** Forget one course's shows: they all play (and pay their ticket) again. */
  resetCourseShows: (courseId: string) => void;
}

export const showsInitial = {
  shows: {} as Record<string, ShowMark>,
  showsMaySkip: false,
};

export function showsActions(set: Set, get: Get) {
  return {
    markShow: (stageId: string, how: ShowMark): number => {
      const s = get();
      const before = s.shows[stageId];
      if (before === "seen" || before === how) return 0;
      const paid = how === "seen" ? SHOW_TICKET_DUST : 0;
      const starDust = s.starDust + paid;
      set({ shows: { ...s.shows, [stageId]: how }, starDust, hasSave: true });
      if (paid) void db.economy.put({ id: 1, starDust, melodyShards: 0 });
      persistSettings(get);
      logEvent(`show.${how}`, { stageId, dust: paid });
      return paid;
    },

    setShowsMaySkip: (on: boolean) => {
      set({ showsMaySkip: on });
      persistSettings(get);
      logEvent("parent.showsMaySkip", { on });
    },

    resetCourseShows: (courseId: string) => {
      const course = courseById(courseId);
      if (!course) return;
      const ids = new Set(course.world.stages.map((stage) => stage.id));
      set({ shows: Object.fromEntries(Object.entries(get().shows).filter(([id]) => !ids.has(id))) });
      persistSettings(get);
      logEvent("parent.resetCourseShows", { courseId });
    },
  };
}
