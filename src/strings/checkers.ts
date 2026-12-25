// Checkers Club player-facing strings. Rules: ≤ 8 simple words per line, warm
// tone, and the words "wrong" / "fail" never appear. Each section is owned by
// one part of the feature — add keys to your own section only.
import { persona } from "../persona.config";

const guide = persona.guide;

const moves = (n: number) => `${n} ${n === 1 ? "move" : "moves"}`;

export const CHECKERS = {
  title: "Checkers Club",
  tagline: `Play checkers with ${guide}!`,

  /** Checker names, shared by every section. */
  piece: { M: "checker", K: "king" },
  side: { w: "your", b: "other" },

  /** Puzzle prompts and hints written by the lesson planner (engine). */
  engine: {
    spotSteps: { M: "Where can this checker step?", K: "Where can the king step?" },
    spotJumps: { M: "Which checkers can it jump?", K: "Which checkers can the king jump?" },
    spotMovers: "Which of your checkers can jump?",
    stars: (stars: number, n: number) => `Collect the ${stars === 1 ? "star" : "stars"} in ${moves(n)}`,
    captureOne: (n: number) => `Jump the checker in ${moves(n)}`,
    captureAll: (n: number) => `Jump them all in ${moves(n)}`,
    double: (n: number) => (n === 2 ? "Jump both in one move" : `Jump all ${n} in one move`),
    crown: (n: number) => `Get a crown in ${moves(n)}`,
    clear: (n: number) => `Clear the board in ${moves(n)}`,
    hintStep: { M: "Checkers step forward on a slant.", K: "A king steps on a slant, any way." },
    hintJump: { M: "Hop over it to the empty square.", K: "A king can jump forward and back." },
    hintMovers: "Find a checker with an empty square behind.",
    hintDouble: "After a jump, jump again!",
    hintCrown: "Reach the far row for a crown.",
    hintMust: "If you can jump, you must jump.",
  },

  /** Board, widgets and teach cards. */
  exercise: {
    // Board labels for screen readers.
    squarePiece: (square: string, side: string, piece: string) => `${square}, ${side} ${piece}`,
    squareStar: (square: string) => `${square}, star`,
    spotHelp: {
      steps: "Tap every square it can step to.",
      jumps: "Tap every checker it can jump.",
      movers: "Tap every checker that can jump.",
    },
    picked: (n: number) => `${n} picked`,
    missionHelp: {
      stars: (one: boolean) => (one ? "Drag the checker to a star." : "Drag a checker to a star."),
      capture: (one: boolean) => (one ? "Drag the checker to jump." : "Drag a checker to jump."),
      crown: (one: boolean) => (one ? "Drag the checker to the top." : "Drag a checker to the top."),
    },
    keepJumping: "Keep jumping!",
    mustJump: "You must jump!",
    movesLeft: (n: number) => (n === 1 ? "1 move left" : `${n} moves left`),
    starsGot: (got: number, all: number) => `${got} of ${all} stars`,
    capturesGot: (got: number, all: number) => `${got} of ${all} jumped`,
    goalCrown: "Reach the far row",
    won: "You did it!",
    outOfMoves: "Out of moves!",
    // Teach cards ("Almost — look at this.").
    rule: {
      steps: { M: "Checkers step forward on a slant.", K: "A king steps on a slant, any way." },
      jumps: { M: "Hop over onto an empty square.", K: "A king jumps forward and back." },
      movers: "If you can jump, you must jump.",
    },
    teachGoal: {
      stars: "Step on every star.",
      capture: "Jump over them, one by one.",
      double: "Land, then jump again!",
      crown: "On the far row, you get a crown!",
      clear: "If you can jump, you must jump.",
    },
    legendGood: "You found it",
    legendMissed: { steps: "It can step here too", jumps: "It can jump this too", movers: "This one can jump too" },
    legendExtra: "Not this one",
  },

  /** Lesson opening demos ("Meet the Checkers"). */
  meet: {
    letsGo: "Let's go!",
    tryIt: "Your turn: drag it to a dot!",
    intro: {
      board: {
        title: "Checkers live on dark squares!",
        lines: ["Step one square on a slant.", "Always forward, never back."],
        tell: [
          { say: "Checkers live on dark squares. Pretend the light ones are lava!" },
          { say: "They step on a slant, one square forward." },
          { say: "Walk one! A plain checker never steps back.", ask: "Take two steps!" },
          { say: "A star, up there! Which way will you zigzag?", ask: "Walk to the star!" },
          { say: "Zig, zag, zig, zag. That is how checkers walk!" },
        ],
      },
      jump: {
        title: "Jump to capture!",
        lines: ["Hop over the other checker.", "The square behind must be empty."],
        tell: [
          { say: "Uh-oh. Somebody is standing in the way!" },
          { say: "Hop over and land behind. The other checker is captured!" },
          { say: "Your turn. Play leapfrog!", ask: "Jump over the other checker!" },
          { say: "No empty square behind it? Then you cannot jump." },
          { say: "Two neighbours! Only one has an empty square behind it.", ask: "Jump over that one!" },
        ],
      },
      double: {
        title: "Jump, then jump again!",
        lines: ["After a jump, look again.", "Many jumps make one move."],
        tell: [
          { say: "Two checkers, with empty squares behind them. Interesting…" },
          { say: "Jump… and jump again! That is all one move." },
          { say: "After a jump, look again. Is there another one?", ask: "Jump two in one move!" },
          { say: "One way gets one checker. The other way gets two!", ask: "Find the double jump!" },
          { say: "Always look twice. The best jumps like to hide!" },
        ],
      },
      crown: {
        title: "Race to the far row!",
        lines: ["Reach the top row.", "Your checker gets a crown!"],
        tell: [
          { say: "The top row is glowing. What happens up there?" },
          { say: "A checker that gets there becomes a king!" },
          { say: "Your turn. March!", ask: "Walk to the top row!" },
          { say: "We put a second checker on top. That is the crown!" },
        ],
      },
      king: {
        title: "Kings go both ways!",
        lines: ["A king steps forward and back.", "Kings can jump backwards too."],
        tell: [
          { say: "A plain checker only goes forward. No way back!" },
          { say: "But a king steps forward and back!" },
          { say: "Take the king for a walk.", ask: "Step back down with the king!" },
          { say: "Somebody is behind him! Kings can jump backwards too.", ask: "Jump backwards!" },
          { say: "Forward, back, hop! It is good to have a king." },
        ],
      },
      must: {
        title: "If you can jump, you must!",
        lines: ["Look for a jump first.", "Then take it!"],
        tell: [
          { say: "Checkers has one bossy rule. Do you know it?" },
          { say: "If you can jump, you must jump!" },
          { say: "Two of your checkers. Only one can jump now.", ask: "Find it and jump!" },
          { say: "Clever players use the rule for a trap. Watch this!" },
          { say: "See? The other side had to jump. Then we jumped!" },
        ],
      },
    },
  },

  /** Path screen. */
  path: {
    puzzles: (n: number) => `${n} puzzles`,
  },
};
