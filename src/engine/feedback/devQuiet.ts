// Development stays silent (voices, music, effects): dev servers and test bots
// run in the background, and a Mac's spoken voice ignores the browser's own
// mute. Add ?sound=1 before the # to hear a dev page. Never true in a build.
export const DEV_QUIET: boolean =
  Boolean(import.meta.env?.DEV) && typeof window !== "undefined" && !new URLSearchParams(window.location.search).has("sound");

/** Some Mac voices ignore volume 0 too, so in quiet development nothing reaches
 *  the voice at all: a line only "starts" and "ends" on time, as the lessons expect. */
function pretendToSpeak(synth: SpeechSynthesis): void {
  let current: { line: SpeechSynthesisUtterance; timer: number } | null = null;
  synth.cancel = () => {
    if (!current) return;
    const { line, timer } = current;
    current = null;
    window.clearTimeout(timer);
    line.dispatchEvent(new Event("error"));
  };
  synth.speak = (line) => {
    synth.cancel();
    const timer = window.setTimeout(() => {
      current = null;
      line.dispatchEvent(new Event("end"));
    }, 300 + (line.text.length * 60) / (line.rate || 1));
    current = { line, timer };
    window.setTimeout(() => line.dispatchEvent(new Event("start")), 0);
  };
}

if (DEV_QUIET && "speechSynthesis" in window) {
  window.speechSynthesis.cancel();
  pretendToSpeak(window.speechSynthesis);
}
