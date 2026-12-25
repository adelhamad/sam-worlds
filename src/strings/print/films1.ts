// Print Lab — words ON the stage of the films of units 1–4 (Pogo's own lines
// are in content/print/shows.ts). Few, short, true; no emoji.
export const FILMS1 = {
  hold: "Hold to print",
  machine: {
    label: "A chess board, and a 3D printer that makes a pawn",
    screen: "Start the printer",
  },
  axes: {
    label: "The nozzle flies over the plate: left and right, front and back, up and down",
    push: { x: ["X, left", "X, right"], y: ["Y, to the front", "Y, to the back"], z: ["Z, down", "Z, up"] },
  },
  line: {
    label: "One layer of a pawn, made of one long line of plastic",
    pad: "Go round with your finger",
    rice: "a grain of rice",
    plastic: "our plastic line",
    fan: "Switch the fan on",
    hot: "soft and hot",
    cold: "cool and hard",
  },
  safety: {
    label: "The hot tip and the warm plate of the printer",
    oven: "180°",
    tip: "210°",
    slide: "Heat of the plate",
    hot: "hot",
    cool: "cool",
    bigHand: "Hand of the grown-up",
    smallHand: "Your hand",
  },
  layers: {
    label: "A rook made of slices",
    peel: "Drag down to peel the layers off",
    slabs: ["Big slice", "Middle slice", "Small slice"],
  },
  slicer: {
    label: "A see-through sheet cuts a chess piece into flat slices",
    sheet: "Height of the sheet",
    bigger: "Is there a bigger one?",
    biggest: "The biggest!",
    moves: "moves for the printer",
  },
  thin: {
    label: "The same hill, printed in thick layers and in thin layers",
    thick: "thick",
    thin: "thin",
    slide: "From thick to thin layers",
    layers: (n: number) => (n === 1 ? "1 layer" : `${n} layers`),
    done: "done!",
    fast: "Fast",
    smooth: "Smooth",
  },
  gravity: {
    label: "A robot whose arm has nothing below it, and blocks that hold each other",
    block: (x: number, z: number) => `Block ${x + 1} in row ${z + 1} from below`,
  },
  tumble: {
    label: "Blocks tipped over so that nothing hangs in the air",
    tip: { left: "Tip it to the left", right: "Tip it to the right", back: "Lay it on its back", front: "Tip it to the front" },
    none: "Nothing hangs!",
    saved: "plastic saved",
  },
  posts: {
    label: "A crane whose arm is held by thin helper posts",
    grow: "Grow the next post",
    snap: "Swipe across the posts",
    name: "supports",
  },
} as const;
