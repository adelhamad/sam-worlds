// Code Lab player-facing strings. Rules: ≤ 8 simple words per line, warm
// tone, and the words "wrong" / "fail" never appear. Each section is owned by
// one part of the feature — add keys to your own section only.
import { persona } from "../persona.config";

const guide = persona.guide;

export const CODE = {
  title: "Code Lab",

  /** Puzzle prompts and hints written by the lesson planner (engine). */
  engine: {
    run: `Take ${guide} to the flag`,
    shortest: "Find the shortest way",
    stars: "Grab the stars, then the flag",
    trace: `Where will ${guide} stop?`,
    debug: "Fix the bug",
    loop: "Use a loop to reach the flag",
    hint: {
      run: "Follow the path one square at a time.",
      walls: "Go around the walls, step by step.",
      shortest: "Count the squares. Use the fewest arrows.",
      stars: "Visit every star before the flag.",
      trace: "Follow each arrow in order.",
      loopTrace: "Do the loop steps again and again.",
      loop: "Find the steps that repeat.",
      debug: "Step through it. One arrow is off.",
    },
  },

  /** Coding widgets and teach cards (UI agent owns this section). */
  exercise: {
    /** One instruction line above each widget (≤ 8 words). */
    help: {
      run: "Tap arrows, then press RUN!",
      stars: "Get every star, then the flag!",
      loop: "Tap a loop, put arrows inside!",
      debug: "One arrow needs to turn.",
      debugPick: "Which way should it point?",
      trace: `Tap where ${guide} will stop.`,
      traced: `${guide} stops there? Press CHECK!`,
    },
    running: `Go, ${guide}, go!`,
    won: "You did it!",
    bumped: "Bonk! A rock.",
    short: "Hmm, not at the flag.",
    full: "No room left!",
    runBtn: "Run",
    watch: "Watch",
    watching: "Watch the bug…",
    start: "Start",
    dir: { N: "up", E: "right", S: "down", W: "left" },
    arrow: (dir: string) => `Arrow ${dir}`,
    add: (dir: string) => `Add arrow ${dir}`,
    addLoop: (times: number) => `Add a loop, ${times} times`,
    remove: (dir: string) => `Take out arrow ${dir}`,
    change: (dir: string) => `Change arrow ${dir}`,
    pick: (dir: string) => `Point ${dir}`,
    loop: (times: number) => `Loop, ${times} times`,
    openLoop: (times: number) => `Put arrows in the loop, ${times} times`,
    removeLoop: "Take out the loop",
    closeLoop: "Close the loop",
    empty: "Your program",
    used: (used: number, max: number) => `${used} of ${max} blocks used`,
    starsGot: (got: number, all: number) => `${got} of ${all} stars`,
    square: (row: number, col: number) => `Row ${row}, column ${col}`,
    squareStart: (row: number, col: number) => `Row ${row}, column ${col}, ${guide} is here`,
    squareStar: (row: number, col: number) => `Row ${row}, column ${col}, a star`,
    pinned: `${guide} stops here`,
    /** The teach card (the "Almost — look at this." sheet). */
    teach: {
      run: "Follow each step in order.",
      stars: "Grab the stars, then the flag.",
      loop: "The loop does the same steps again.",
      debug: "This arrow was off.",
      trace: `${guide} stops on the pin.`,
      loopTrace: "Do the loop steps, then stop.",
      yourTap: "You tapped the ring.",
    },
  },

  /** Opening demos of a lesson (UI agent owns this section). */
  meet: {
    letsGo: "Let’s go!",
    tryIt: `Tap an arrow to move ${guide}!`,
    again: "Watch again",
    intros: {
      sequence: { title: "Meet code!", lines: ["A program is steps in order.", `${guide} does them one by one.`], tell: [
        { say: "Beep boop! Today I only move when you tell me." },
        { say: "A program is steps in order. I do them one by one." },
        { say: "Same arrows, other order… bonk! The order matters." },
        { say: "Be my driver! Tap the arrows.", ask: "Steer me to the flag!" },
        { say: "That was your own program. You are coding!" },
      ] },
      stars: { title: "Star path!", lines: ["Walk over a star to grab it.", "Get them all, then the flag."], tell: [
        { say: "A shiny star! I grab it when I step on it." },
        { say: "Straight to the flag? Hmm. The flag waits for the star." },
        { say: "Star first, then the flag. Hooray!" },
        { say: "Now you steer. Do not forget the star!", ask: "Star first, then the flag!" },
      ] },
      trace: { title: "Read the code!", lines: ["Read it. Where does it end?", "Follow each arrow in your head."], tell: [
        { say: "Shh! I stand still. First, we only read the arrows." },
        { say: "Let your eyes do the walking, arrow by arrow." },
        { say: "New program! Where will I stop?", ask: "Tap the square where I stop!" },
        { say: "One more. This one turns around!", ask: "Tap the square where I stop!" },
        { say: "You ran the code in your head. Coders do that too!" },
      ] },
      bug: { title: "Bug hunt!", lines: ["A bug is a mistake you can fix.", "Turn the arrow, and it works!"], tell: [
        { say: "Flag, here I come… bonk! Ouch. What happened?" },
        { say: "One arrow points the other way. We call that a bug!" },
        { say: "Long ago, a real moth got stuck inside a computer!" },
        { say: "Please fix my program!", ask: "Tap the arrow to turn it!" },
        { say: "It works! Finding bugs is a real coder's job." },
      ] },
      loop: { title: "Loops!", lines: ["A loop repeats steps.", "×3 means do it three times."], tell: [
        { say: "Right, up, right, up, right, up… so many arrows!" },
        { say: "A loop is shorter: do this three times." },
        { say: "How many times must I repeat this one?", ask: "Pick the right number!" },
        { say: "Three times! Short code, long walk." },
      ] },
    },
  },
};
