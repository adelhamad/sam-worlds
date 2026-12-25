// Print Lab — what Pogo says on a puzzle: prompt (≤ 8 simple words), hint, and
// the one warm line that teaches the idea on the "Almost — look at this." card
// (≤ 14 words). Written for the lesson planner (src/engine/print). Everything
// here must be true of a real FDM printer with PLA.
import type { FaultId, FlawId } from "../../engine/print/types";

export interface TaskWords {
  prompt: string;
  hint: string;
  explain: string;
}

const DOCTOR: Record<FaultId, TaskWords> = {
  strings: {
    prompt: "Hairy threads everywhere! What went off?",
    hint: "Thin threads mean the plastic is too runny.",
    explain: "A nozzle that is too hot drips. The drips pull into thin hairs.",
  },
  splits: {
    prompt: "The layers come apart! What went off?",
    hint: "Layers must melt together to hold.",
    explain: "A nozzle that is too cold cannot melt the layers together.",
  },
  curl: {
    prompt: "The corners curl up! What went off?",
    hint: "What keeps the bottom warm?",
    explain: "Plastic shrinks as it cools. A warm bed keeps the corners down.",
  },
  loose: {
    prompt: "The first line will not stick! Why?",
    hint: "The nozzle should press the first line down.",
    explain: "When the nozzle is too high, the first line just lies there. It cannot grip.",
  },
  squashed: {
    prompt: "The first layer is squashed flat! Why?",
    hint: "The nozzle needs a tiny bit of room.",
    explain: "When the nozzle is too low, it scrapes the first layer flat.",
  },
  ripples: {
    prompt: "The walls are wavy! What went off?",
    hint: "What makes the machine shake?",
    explain: "Moving too fast shakes the machine. The shaking leaves waves in the walls.",
  },
  droop: {
    prompt: "Part of it fell down! What is missing?",
    hint: "Plastic cannot be printed on thin air.",
    explain: "Nothing was under that part. Supports hold it up while it prints.",
  },
  sunken: {
    prompt: "The top caved in! What is missing?",
    hint: "What is inside the print?",
    explain: "The top needs something to lie on. A light grid inside holds it up.",
  },
};

const FIX: Record<FlawId, string> = {
  floating: "A gap means the head has nothing to stand on. It must touch.",
  "thin-neck": "A very thin neck snaps easily. Thicker is stronger.",
  "round-base": "A round bottom rolls and cannot stick to the bed. Flat is best.",
  "too-tall": "Read the ruler, then ask for the height you want.",
  "too-wide": "Too wide will not fit its square. Ask for a narrower base.",
  "wrong-head": "The AI mixed up the pieces. Say which head you want.",
};

export const PRINT_TASKS = {
  parts: {
    prompt: "Put the printer back together",
    hint: "Follow the plastic: spool, tube, nozzle, bed.",
    explain: "Every part has one job. Together they make a printer.",
  },
  partsByJob: {
    prompt: "Which part does each job?",
    hint: "Read the job. Which part can do that?",
    explain: "Think about what each part does, not only how it looks.",
  },
  driveStar: {
    prompt: "Drive the nozzle to the star",
    hint: "First left or right, then front or back, then up.",
    explain: "X goes sideways, Y goes back and Z goes up. Three numbers find any spot.",
  },
  driveCode: {
    prompt: "Drive the nozzle to this spot",
    hint: "X is sideways, Y is back, Z is up.",
    explain: "X goes sideways, Y goes back and Z goes up. Three numbers find any spot.",
  },
  path: {
    prompt: "Fill the layer with one line",
    hint: "Look for corners that have only one way in.",
    explain: "One long line with no stops makes a neat, strong layer.",
  },
  pathTricky: {
    prompt: "One line, every square, no lifting!",
    hint: "Do the dead ends first, or save one for last.",
    explain: "Plan ahead: a lonely square is easy to leave behind.",
  },
  stack: {
    prompt: "Stack the slices to build this",
    hint: "Start at the bottom. What touches the bed?",
    explain: "A printer builds from the bottom up, one slice at a time.",
  },
  stackExtra: {
    prompt: "Build this. One slice is extra!",
    hint: "Check each layer. One slice fits nowhere.",
    explain: "A printer builds from the bottom up, one slice at a time.",
  },
  sliceVox: {
    prompt: "Where does the slice look like this?",
    hint: "Move the cut up and watch the slice change.",
    explain: "A slicer cuts the model into flat layers. Each height has its own shape.",
  },
  sliceRound: {
    prompt: "Where is the circle this big?",
    hint: "Wide parts give big circles. Thin parts give small ones.",
    explain: "Cut a round thing flat and you get a circle, big or small.",
  },
  support: {
    prompt: "Tap every block that would droop",
    hint: "Look just under each block, straight and slanted.",
    explain: "A block needs one under it, or a gentle slope. Never thin air!",
  },
  turn: {
    prompt: "Tip it so nothing droops",
    hint: "Put the big flat side on the bed.",
    explain: "The same thing can print easily or badly. Turn it before you print!",
  },
  turnFew: {
    prompt: "Tip it so the least droops",
    hint: "Put the big flat side on the bed.",
    explain: "The same thing can print easily or badly. Turn it before you print!",
  },
  copy: {
    prompt: "Build the same model",
    hint: "Turn the model. Count each tower.",
    explain: "Count how tall each tower is, one spot at a time.",
  },
  views: {
    prompt: "Build something with these three shadows",
    hint: "Start with the top view. It shows where towers stand.",
    explain: "Front, side and top each show a part of the truth.",
  },
  spinOutline: {
    prompt: "Match the outline, then spin it",
    hint: "Go row by row, from the bottom up.",
    explain: "Spin half an outline all the way round and you get a round piece.",
  },
  spinPiece: {
    prompt: "Draw the line that makes this",
    hint: "Where is it wide? Where is it thin?",
    explain: "Wide rows make the base and head. Thin rows make the neck.",
  },
  code: {
    prompt: "Set the numbers to make this",
    hint: "h is how tall. r is from the middle out.",
    explain: "Each number changes one thing: how tall, how wide or how high up.",
  },
  codeBox: {
    prompt: "Set the numbers to make this",
    hint: "w is how wide, d how deep, h how tall.",
    explain: "Each number changes one thing: how tall, how wide or how high up.",
  },
  ask: {
    prompt: "Tell the AI exactly what you see",
    hint: "Read the ruler and look at every part.",
    explain: "The AI cannot see your idea. Every detail you say helps it.",
  },
  fix: {
    prompt: "Check the AI's work. What must change?",
    hint: "Compare it with what you asked for, part by part.",
  },
  fixExplain: FIX,
  doctor: DOCTOR,
};
