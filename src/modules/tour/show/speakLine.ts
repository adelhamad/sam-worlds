// One line of Pogo's story, told: the device voice says it (when sound is on
// and there is a voice) and the caller hears which word is being said, so the
// bubble can write itself along. Without a voice only the timing is left.
import { hushSpeech, speechSupported } from "../../../engine/feedback/speech";
import { DEV_QUIET } from "../../../engine/feedback/devQuiet";

/** The voice has this long to start; then the words go on without it. */
const START_MS = 900;
const RATE = 0.95;

/** About how long the line takes to say (ms), with a small breath at the end. */
export function lineMs(text: string): number {
  return 500 + text.length * 62;
}

export interface LineTelling {
  /** Resolves when the line is said (never later than a length-based cap), or at once when stopped. */
  done: Promise<void>;
  stop: () => void;
}

/** Start of each word in the text, in characters. */
function wordStarts(text: string): number[] {
  return Array.from(text.matchAll(/\S+/g), (match) => match.index);
}

function utteranceOf(text: string): SpeechSynthesisUtterance {
  const line = new SpeechSynthesisUtterance(text);
  if (DEV_QUIET) line.volume = 0;
  line.rate = RATE;
  line.pitch = 1.1;
  line.lang = "en-US";
  return line;
}

/**
 * Tell `text`; `onWord(n)` is called with the number of words told so far.
 * `voice: false` = timing only (sound is off).
 */
export function speakLine(text: string, { voice, onWord }: { voice: boolean; onWord: (count: number) => void }): LineTelling {
  const starts = wordStarts(text);
  const guess = lineMs(text);
  const timers: number[] = [];
  let resolve: () => void = () => undefined;
  let over = false;
  let writing = false;
  let started = false;
  let heardWords = false;
  let told = 0;
  const done = new Promise<void>((settle) => { resolve = settle; });

  const show = (count: number) => {
    if (over || count <= told) return;
    told = count;
    onWord(count);
  };
  const finish = () => {
    if (over) return;
    show(starts.length);
    over = true;
    timers.forEach((id) => window.clearTimeout(id));
    resolve();
  };
  /** The words on a clock: used until (unless) the voice reports its own. */
  const write = (thenFinish: boolean) => {
    if (!writing) {
      writing = true;
      const span = guess - 500;
      starts.forEach((at, i) => timers.push(window.setTimeout(() => { if (!heardWords) show(i + 1); }, (at / text.length) * span)));
    }
    if (thenFinish) timers.push(window.setTimeout(finish, guess));
  };

  const speaks = voice && speechSupported();
  if (speaks) {
    try {
      hushSpeech();
      const line = utteranceOf(text);
      line.onstart = () => { started = true; write(false); };
      line.onboundary = (event) => {
        if (event.name && event.name !== "word") return;
        heardWords = true;
        show(starts.filter((at) => at <= event.charIndex).length);
      };
      line.onend = finish;
      // Cut off by another voice (a tapped word) or no voice at all: the words still finish on time.
      line.onerror = () => { if (!over) write(true); };
      // An empty voice list and no start: this device cannot speak, so the clock ends the line.
      timers.push(window.setTimeout(() => write(!started && window.speechSynthesis.getVoices().length === 0), START_MS));
      timers.push(window.setTimeout(finish, START_MS + guess * 1.8));
      window.speechSynthesis.speak(line);
    } catch {
      write(true);
    }
  } else {
    write(true);
  }

  return {
    done,
    stop: () => {
      if (over) return;
      over = true;
      timers.forEach((id) => window.clearTimeout(id));
      if (speaks) hushSpeech();
      resolve();
    },
  };
}
