// Development stays silent (voices, music, effects): dev servers and test bots
// run in the background, and a Mac's spoken voice ignores the browser's own
// mute. Add ?sound=1 before the # to hear a dev page. Never true in a build.
export const DEV_QUIET: boolean =
  Boolean(import.meta.env?.DEV) && typeof window !== "undefined" && !new URLSearchParams(window.location.search).has("sound");
