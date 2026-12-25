// The shows' own words (every course): what Pogo says around the story itself —
// the buttons, the friendly "wait", the film shelf, the ticket.
import { persona } from "../persona.config";
import { TOUR } from "./tour";

const guide = persona.guide;

export const SHOW = {
  /** Marquee over the closed curtain. */
  presents: `${guide} presents`,
  next: "Next",
  letsPlay: "Let's play!",
  done: "Done",
  back: "Go back one picture",
  sayAgain: "Say it again",
  /** NEXT was tapped too early. */
  wait: ["Wait, look at this!", "Eyes up here! It's good!", "One moment… watch this!"],
  /** NEXT was tapped while the stage waits for him. */
  yourTurn: ["Your turn first! Try it up here!", "Psst! The stage is waiting for you!", "You do this one! Go on!"],
  skip: "Skip",
  holdSkip: "Hold to skip",
  /** After the long press. */
  kept: "Okay! I'll keep this film for you.",
  dots: (now: number, total: number) => `Picture ${now} of ${total}`,
  /** The ticket at the end. */
  ticket: "Film ticket",
  theEnd: "The end!",

  // Finding a show again
  replay: "Watch the show again",
  watch: "Watch the show",
  films: "Films",
  shelfTitle: `${guide}'s films`,
  shelfCount: (seen: number, total: number) => `${seen} / ${total} watched`,
  shelfHow: "Tap a film to watch it. As often as you like!",
  shelfFull: "You watched them all! Tap one to see it again.",
  state: { seen: "Watched", skipped: "Not finished", new: "New film", locked: "Locked" },
  lockedFilm: "Finish the lesson before it first!",
  close: TOUR.path.close,

  /** World Tour: the new countries of a lesson, met from the plane window. */
  tour: {
    title: "New friends today!",
    lands: (countries: number) => ({ say: `Seat belts on! ${countries} new countries are down there.`, ask: "Lift the window shades!" }),
    fly: "Look, here they are on the big map. Whoosh!",
    shapes: "Every country has its own shape, like a puzzle piece.",
    find: ["Oops! I dropped all the flags. Can you help?", "One more! Look closely at the colours."],
    findAsk: (name: string) => `Find the flag: ${name}!`,
    wave: "They are waving! Now let's visit them.",
    shade: (nth: number) => `Window ${nth}`,
  },
  /** Course Kit: each picture hides under a cloth. */
  kit: {
    cloth: "Pull off the cloth!",
    recall: (title: string) => `Do you remember? “${title}”`,
    recallAsk: "Tap the right picture!",
  },
  /** Languages: every new phrase sits under a lid. */
  lang: {
    first: { word: "I brought you something. What is under the lid?", letter: "Shh! A letter is hiding under here." },
    more: [
      "Another one! Say it as loud as you like.",
      "Now whisper it, like a secret!",
      "This one… say it like a robot!",
      "Try this one with a big, big smile!",
      "One more. Say it like a giant!",
    ],
    ask: "Lift the lid, then say it!",
    lid: "Lift the lid",
    said: "I said it!",
    game: "Lids down! Which one do I mean?",
    gameAsk: "Tap the right card!",
    party: "You know them all!",
  },
} as const;
