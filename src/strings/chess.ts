// Chess Camp player-facing strings. Rules: ≤ 8 simple words per line, warm
// tone, and the words "wrong" / "fail" never appear. Each section is owned by
// one part of the feature — add keys to your own section only.
import { persona } from "../persona.config";

const guide = persona.guide;

/** "the rook" when a piece is named, otherwise the fallback ("a piece"). */
function named(piece: string | null, fallback: string, article = "the"): string {
  return piece ? `${article} ${piece}` : fallback;
}

export const CHESS = {
  title: "Chess Camp",
  tagline: `Learn chess with ${guide}!`,

  /** Piece names (singular), shared by every section. */
  piece: { K: "king", Q: "queen", R: "rook", B: "bishop", N: "knight", P: "pawn" },

  /** Puzzle prompts and hints written by the lesson planner (engine). */
  engine: {
    spotMoves: (piece: string) => `Where can the ${piece} go?`,
    spotCaptures: (piece: string) => `What can the ${piece} capture?`,
    spotAttackers: "Who is attacking your king?",
    spotSafe: "Where is the king safe?",
    stars: (stars: number, moves: number) =>
      `Collect the ${stars === 1 ? "star" : "stars"} in ${moves} ${moves === 1 ? "move" : "moves"}`,
    captureOne: (piece: string, moves: number) => `Capture the ${piece} in ${moves} ${moves === 1 ? "move" : "moves"}`,
    captureAll: (moves: number) => `Capture every piece in ${moves} moves`,
    captureBest: "Capture the best piece!",
    promote: (moves: number) => `Reach the top in ${moves} moves`,
    check: "Check the king in 1 move",
    escape: "Save your king!",
    mate: "Checkmate in 1 move",
    count: "How many points?",
    placeOne: (piece: string) => `Put the ${piece} at home`,
    placeTwo: (piece: string) => `Put the ${piece}s at home`,
    placeRoyals: "Put the king and queen at home",
    placeGroup: "Put the pieces at home",
    placeRow: "Set up the back row",
    hintMove: {
      K: "The king takes one step, any way.",
      Q: "The queen slides straight or diagonally.",
      R: "The rook slides in straight lines.",
      B: "The bishop slides along diagonals.",
      N: "The knight jumps in an L shape.",
      P: "Pawns step forward and capture diagonally.",
    },
    hintCapture: {
      K: "The king cannot take a guarded piece.",
      Q: "The queen captures along her lines.",
      R: "The rook captures along straight lines.",
      B: "The bishop captures along diagonals.",
      N: "The knight captures where it lands.",
      P: "Pawns capture one step diagonally forward.",
    },
    hintAttackers: "Follow each piece's path to your king.",
    hintSafe: "A safe square is one nobody attacks.",
    hintCheck: "Check means your piece attacks the king.",
    hintEscape: "Step to a square nobody attacks.",
    hintMate: "Attack the king and block every escape.",
    /** "Rook 5, knight 3, pawn 1." from ["rook 5", "knight 3", "pawn 1"]. */
    hintCount: (parts: string[]) => {
      const line = parts.join(", ");
      return `${line.charAt(0).toUpperCase()}${line.slice(1)}.`;
    },
    hintPlace: {
      K: "The king stands beside his queen.",
      Q: "The queen starts on her own colour.",
      R: "Rooks live in the corners.",
      B: "Bishops stand beside the king and queen.",
      N: "Knights stand next to the rooks.",
      P: "Pawns line up in front.",
    },
    hintRow: "Rooks, knights, bishops, then queen and king.",
    // Special Moves unit
    spotCastle: "Where can the king go? Castling too!",
    castle: (moves: number) => (moves === 1 ? "Castle your king in 1 move" : `Castle your king in ${moves} moves`),
    enPassant: "Capture the pawn that just jumped!",
    promotePick: "Make a new piece that gives check",
    hintSpotCastle: "Castling: the king steps two toward the rook.",
    hintCastle: "The king steps two squares toward the rook.",
    hintCastleWay: "Nothing may stand between king and rook.",
    hintPassant: "Capture it as if it stepped once.",
    hintPick: "Which new piece would attack the king?",
  },

  /** Board, widgets and teach cards. */
  exercise: {
    // Board labels for screen readers.
    side: { w: "white", b: "black" },
    squarePiece: (square: string, side: string, piece: string) => `${square}, ${side} ${piece}`,
    squareStar: (square: string) => `${square}, star`,
    // The one instruction line above each widget.
    spotHelp: {
      moves: "Tap every square it can reach.",
      captures: "Tap every piece it can capture.",
      attackers: "Tap every piece that attacks it.",
      safe: "Tap every safe square.",
      castle: "Tap every square the king can go.",
    },
    picked: (n: number) => `${n} picked`,
    /** `piece` is the only piece that can move, or null when the child must choose. */
    missionHelp: {
      stars: (piece: string | null) => `Drag ${named(piece, "a piece")} to a star.`,
      capture: (piece: string | null) => `Drag ${named(piece, "a piece")} to capture.`,
      promote: (piece: string | null) => `Drag ${named(piece, "a pawn")} to the top.`,
      check: (piece: string | null) => `Drag ${named(piece, "a piece")} to give check.`,
      mate: (piece: string | null) => `Drag ${named(piece, "a piece")} to trap the king.`,
      escape: (piece: string | null) => `Drag ${named(piece, "a piece", "your")} to a safe square.`,
      castle: (piece: string | null) => `Drag ${named(piece, "the king")} two squares.`,
      "en-passant": (piece: string | null) => `Drag ${named(piece, "a pawn")} behind the jumper.`,
      "promote-pick": (piece: string | null) => `Drag ${named(piece, "the pawn")} to the top.`,
    },
    movesLeft: (n: number) => (n === 1 ? "1 move left" : `${n} moves left`),
    starsGot: (got: number, all: number) => `${got} of ${all} stars`,
    capturesGot: (got: number, all: number) => `${got} of ${all} captured`,
    goal: {
      stars: "Collect the stars",
      capture: "Capture the pieces",
      promote: "Reach the top row",
      check: "Give check",
      mate: "Checkmate",
      escape: "Save the king",
      castle: "Castle the king",
      "en-passant": "Catch the pawn that jumped",
      "promote-pick": "Pick a new piece",
    },
    // The promotion picker (Special Moves).
    pickTitle: "Pick a new piece!",
    pickPiece: (piece: string) => `Become a ${piece}`,
    won: "You did it!",
    outOfMoves: "Out of moves!",
    stillDanger: "Still in danger!",
    countHelp: "Add up the points.",
    countDisplay: "Your number",
    erase: "Erase",
    placeHelp: "Drag each piece to its home.",
    placeBack: "Drag a piece back to change it.",
    homeSquare: (square: string, piece: string | null) => (piece ? `${square}, ${piece}` : `${square}, empty`),
    trayPiece: (piece: string) => `${piece} to place`,
    // Teach cards ("Almost — look at this.").
    rule: {
      K: "The king takes one step, any way.",
      Q: "The queen slides straight or diagonally.",
      R: "The rook slides in straight lines.",
      B: "The bishop slides along diagonals.",
      N: "The knight jumps in an L shape.",
      P: "Pawns step forward and capture diagonally.",
    },
    teachAttackers: "These pieces can reach it.",
    teachSafe: "A safe square is one nobody attacks.",
    teachGoal: {
      promote: "At the top, a pawn becomes a queen!",
      check: "Check! Your piece attacks the king.",
      mate: "Checkmate! The king has no way out.",
      escape: "The king steps out of danger.",
      castle: "Castled! The rook hops over the king.",
      "en-passant": "En passant! The jumper is caught.",
      "promote-pick": "A pawn can become any piece!",
    },
    teachCastle: "Castling: king two steps, rook hops over.",
    legendGood: "You found it",
    legendMissed: {
      moves: "It can go here too",
      captures: "It can capture this too",
      attackers: "This one attacks too",
      safe: "This square is safe too",
      castle: "The king can go here too",
    },
    legendExtra: "Not this one",
    worth: (piece: string, points: number) => `${piece} ${points}`,
    home: {
      K: "The king stands beside his queen.",
      Q: "The queen starts on her own colour.",
      R: "Rooks live in the corners.",
      B: "Bishops stand beside the king and queen.",
      N: "Knights stand next to the rooks.",
      P: "Pawns line up in front.",
    },
    homeRow: "Rooks, knights, bishops, then queen and king.",
  },

  /** Lesson shows ("Meet the Rook"): `lines` = the rule in short, `tell` = Pogo's story, beat by beat. */
  meet: {
    letsGo: "Let's go!",
    tryIt: "Drag it to any dot!",
    again: "Again",
    priceless: "Priceless!",
    points: (n: number) => (n === 1 ? "1 point" : `${n} points`),
    intro: {
      R: { title: "Meet the rook!", lines: ["It slides in straight lines.", "As far as it likes!"], tell: [
          { say: "Meet the rook! It looks like a castle tower." },
          { say: "Vroom! It slides in straight lines, as far as it likes." },
          { say: "Now you are the driver!", ask: "Slide the rook two times!" },
          { say: "Two stars! The rook can only turn after it stops.", ask: "Grab both stars!" },
          { say: "An enemy on its line? The rook captures it. Bam!" },
        ] },
      B: { title: "Meet the bishop!", lines: ["It slides along diagonals.", "It always stays on one colour."], tell: [
          { say: "This is the bishop. It never walks straight!" },
          { say: "It slides on slanted lines. We call them diagonals." },
          { say: "Your go! Stay on the slant.", ask: "Slide the bishop two times!" },
          { say: "Two stars for the bishop. Can you fetch them?", ask: "Grab both stars!" },
          { say: "That star is on the other colour. A bishop can never get there!" },
        ] },
      Q: { title: "Meet the queen!", lines: ["She slides straight or diagonally.", "She is the strongest piece!"], tell: [
          { say: "What if a rook and a bishop mixed together?" },
          { say: "Ta-da! The queen! Straight lines and slanted lines." },
          { say: "She goes any way she likes. Try!", ask: "Slide the queen three times!" },
          { say: "Three stars! Can she get them all?", ask: "Grab all three stars!" },
          { say: "She is the strongest piece of all. Zap!" },
        ] },
      K: { title: "Meet the king!", lines: ["He takes one step, any way.", "Always keep him safe!"], tell: [
          { say: "Shh… here comes the king. The most important piece!" },
          { say: "He is slow. One small step, any way." },
          { say: "Walk him around like a real king.", ask: "Take three king steps!" },
          { say: "There is a star. How many steps will he need?", ask: "Walk him to the star!" },
          { say: "If the king gets trapped, the game is over. Guard him!" },
        ] },
      N: { title: "Meet the knight!", lines: ["It jumps in an L shape.", "Two squares, then one sideways.", "It can jump over pieces!"], tell: [
          { say: "Neigh! This is the knight. It looks like a horse." },
          { say: "Two squares, then one to the side. Like an L!" },
          { say: "Friends in the way? No problem. It jumps right over!" },
          { say: "Your turn. Hop, hop!", ask: "Jump two times!" },
          { say: "This star is two jumps away. Can you find them?", ask: "Jump to the star!" },
          { say: "What a ride! Clever horse." },
        ] },
      P: { title: "Meet the pawn!", lines: ["It steps straight ahead.", "Its first step can be two.", "It captures diagonally."], tell: [
          { say: "This is a pawn. Small, but very brave!" },
          { say: "It walks straight ahead. Its first step may be two!" },
          { say: "But it captures on a slant. Look, a horse!", ask: "Catch the horse!" },
          { say: "Now march! What waits at the top?", ask: "Walk the pawn to the top!" },
          { say: "It became a queen! Little pawns can get very big." },
        ] },
      values: { title: "Every piece has points!", lines: ["More points means more power.", "The king is priceless!"], tell: [
          { say: "Every piece has points. More points, more power!" },
          { say: "Who has the most points? The king does not count.", ask: "Tap the strongest piece!" },
          { say: "A rook on one side. A knight and pawn on the other.", ask: "Tap the side with more points!" },
          { say: "Five beats four! Count first, then swap pieces." },
          { say: "And the king? Priceless! Without him the game is over." },
        ] },
      home: { title: "Every piece has a home!", lines: ["Rooks live in the corners.", "Knights next, then bishops.", "Queen on her colour, king beside."], tell: [
          { say: "Bedtime for the pieces! Everyone has a home square." },
          { say: "Rooks in the corners. Then the horses, then the bishops." },
          { say: "The white queen sleeps on a light square.", ask: "Tap the queen's home!" },
          { say: "One bed is left, right beside her.", ask: "Tap the king's home!" },
          { say: "Good night, everyone! That is how a real game starts." },
        ] },
      check: { title: "This is check!", lines: ["Check! The king is in danger.", "He must get safe right away."], tell: [
          { say: "The black king is having a quiet walk…" },
          { say: "Whoosh! The rook looks right at him. That is check!" },
          { say: "In check, the king must get safe right away." },
          { say: "Your turn to surprise him!", ask: "Give check with the rook!" },
          { say: "Check is only a warning. The game goes on!" },
        ] },
      mate: { title: "This is checkmate!", lines: ["Checkmate! The king is trapped.", "No safe square is left.", "That wins the game!"], tell: [
          { say: "The black king hides in the corner. Can he get out?" },
          { say: "My king stands close. These two squares are not safe!" },
          { say: "Only the top row is left. Close it!", ask: "Slide the rook to the top!" },
          { say: "Checkmate! He is trapped, and you win the game!" },
          { say: "“Checkmate” comes from old Persian words: the king is helpless!" },
        ] },
      castle: { title: "Meet castling!", lines: ["The king steps two squares.", "The rook hops over him.", "Only if neither has moved yet."], tell: [
          { say: "The king wants to hide in a cosy corner." },
          { say: "Castling! King two squares, and the rook hops over him!" },
          { say: "Two pieces in one move. Now you!", ask: "Slide the king two squares!" },
          { say: "A bishop in the way? Then he cannot castle yet." },
          { say: "And if the king has moved before? No castling any more." },
        ] },
      passant: { title: "Meet en passant!", lines: ["A pawn jumps two past yours.", "Catch it as if it stepped once!", "Only right after its jump."], tell: [
          { say: "A sneaky black pawn wants to run past yours." },
          { say: "Zip! Two squares in one jump. Did it get away?" },
          { say: "Not so fast! Catch it as if it took one step." },
          { say: "Here it runs again!", ask: "Catch it on the slant!" },
          { say: "It is called en passant: “in passing”. Only right after its jump!" },
        ] },
      pick: { title: "Pick a new piece!", lines: ["A pawn at the top changes.", "Queen, rook, bishop or knight!", "Pick the one that helps most."], tell: [
          { say: "A pawn at the top changes into a new piece." },
          { say: "Queen, rook, bishop or knight. You pick!" },
          { say: "Which one gives check to the black king? Try them!", ask: "Tap a piece to try it!" },
          { say: "The horse! Sometimes a knight is better than a queen." },
        ] },
    },
  },

  /** Path screen bits that are chess-only (chess set shelf). */
  path: {
    set: "Chess set",
    setTitle: `${persona.name}'s Chess Set`,
    setCount: (owned: number, total: number) => `${owned} / ${total} keepsakes`,
    setHow: "Open treasure chests to fill it!",
    setFull: "Your chess set is full!",
    setHidden: "Open a chest to find me!",
    setMystery: "???",
    // Lesson card
    puzzles: (count: number) => `${count} puzzles`,
  },
};
