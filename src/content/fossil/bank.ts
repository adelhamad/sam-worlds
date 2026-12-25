// Fossil Hunters' Course Kit templates (docs/COURSE_KIT.md §1.2–1.3): dinosaur
// knowledge mixed into the dig puzzles. Every fact is widely agreed. Template ids
// may change freely; units.ts picks them by key. No emoji.
import type { IconName } from "../iconNames";
import type { KitItem, KitTemplate } from "../../engine/kit/types";

const card = (id: string, label: string, icon?: IconName): KitItem => (icon ? { id, label, art: { kind: "icon", name: icon } } : { id, label });
/** Cards from labels: ids are `<prefix><n>`. */
const cards = (prefix: string, labels: string[]): KitItem[] => labels.map((label, i) => card(`${prefix}${i + 1}`, label));
/** Partners from [left, right] rows. */
const pairs = (prefix: string, rows: Array<[string, string]>) =>
  rows.map(([left, right], i) => ({ left: card(`${prefix}-l${i + 1}`, left), right: card(`${prefix}-r${i + 1}`, right) }));

const BANK = {
  tools: {
    kind: "pairs", id: "fossil-tools", prompt: "Match each digger tool to its job",
    explain: "Diggers pick the right tool so bones stay safe.",
    pairs: pairs("tools", [
      ["Soft brush", "Sweep away dust"],
      ["Hammer", "Crack hard rock"],
      ["Tape measure", "Find out how long"],
      ["Grid map", "Mark where bones lay"],
      ["Plaster coat", "Keep a bone safe"],
      ["Camera", "Take photos"],
      ["Notebook", "Write down notes"],
      ["Sieve", "Catch tiny teeth"],
    ]),
  },
  dig: {
    kind: "order", id: "fossil-dig", prompt: "Put the digger's jobs in order",
    explain: "Find, dig, wrap, carry, clean, then show.",
    sequences: [
      cards("dig0-", ["Spot a bone in the rock", "Dig around the bone", "Wrap it in plaster", "Drive it to the lab", "Unwrap and clean it", "Show it in a museum"]),
    ],
  },
  who: {
    kind: "pairs", id: "fossil-who", prompt: "Which dinosaur is it?",
    explain: "Horns, plates, sails and clubs help name a dinosaur.",
    pairs: pairs("who", [
      ["Three horns and a frill", "Triceratops"],
      ["Plates along its back", "Stegosaurus"],
      ["Club on its tail", "Ankylosaurus"],
      ["Very long neck", "Brachiosaurus"],
      ["Tiny arms, huge bite", "T. rex"],
      ["Sail on its back", "Spinosaurus"],
      ["Long head crest", "Parasaurolophus"],
      ["Feathers and a toe claw", "Velociraptor"],
    ]),
  },
  body: {
    kind: "pairs", id: "fossil-body", prompt: "What was each part for?",
    explain: "The shape of a part shows what it did.",
    pairs: pairs("body", [
      ["Very long neck", "Reach far for leaves"],
      ["Sharp teeth", "Slice up meat"],
      ["Bony armour", "Block hungry bites"],
      ["Tail club", "Swing and whack"],
      ["Beak", "Snip off plants"],
      ["Long legs", "Run fast"],
      ["Eyes", "Look around"],
      ["Nose", "Sniff out smells"],
    ]),
  },
  traces: {
    kind: "sort", id: "fossil-traces", prompt: "Body part, or a mark it left?",
    explain: "Bones and teeth are body fossils. Footprints are trace fossils.",
    buckets: [
      {
        bucket: card("traces-b0", "Part of its body", "bone"),
        items: cards("traces0-", ["Skull", "Tooth", "Rib", "Horn", "Backbone", "Leg bone"]),
      },
      {
        bucket: card("traces-b1", "Mark it left", "footprints"),
        items: cards("traces1-", ["Footprint", "Bite mark", "Claw scratch", "Fossil poo", "Tail drag mark", "Trail of steps"]),
      },
    ],
  },
  forms: {
    kind: "order", id: "fossil-forms", prompt: "How is a fossil made?",
    explain: "Mud covers a bone, then it slowly turns to stone.",
    sequences: [
      cards("forms0-", ["A dinosaur dies", "Mud and sand cover it", "More layers pile on top", "Bone slowly turns to stone", "Wind and rain wear rock away", "A digger finds the fossil"]),
    ],
  },
  eats: {
    kind: "sort", id: "fossil-eats", prompt: "Plant eater or meat eater?",
    explain: "Triceratops munched plants. T. rex ate meat.",
    buckets: [
      {
        bucket: card("eats-b0", "Plants", "leaf"),
        items: cards("eats0-", ["Triceratops", "Stegosaurus", "Brachiosaurus", "Ankylosaurus", "Diplodocus", "Iguanodon", "Parasaurolophus"]),
      },
      {
        bucket: card("eats-b1", "Meat", "meat"),
        items: cards("eats1-", ["T. rex", "Velociraptor", "Spinosaurus", "Allosaurus", "Deinonychus", "Carnotaurus"]),
      },
    ],
  },
  clues: {
    kind: "sort", id: "fossil-clues", prompt: "Plant eater clue or meat eater clue?",
    explain: "Knife teeth cut meat. Leaf-shaped teeth chew plants.",
    buckets: [
      {
        bucket: card("clues-b0", "Plant eater", "leaf"),
        items: cards("clues0-", ["Munched ferns", "Leaf-shaped teeth", "Chewed pine needles", "Stripped leaves off trees", "Snipped twigs"]),
      },
      {
        bucket: card("clues-b1", "Meat eater", "meat"),
        items: cards("clues1-", ["Saw-edged teeth", "Teeth like steak knives", "Chased its dinner", "Caught fish", "Bone bits in its poo"]),
      },
    ],
  },
  ages: {
    kind: "sort", id: "fossil-ages", prompt: "When did it live?",
    explain: "Triassic came first, then Jurassic, then Cretaceous.",
    buckets: [
      {
        bucket: card("ages-b0", "Triassic"),
        items: cards("ages0-", ["Eoraptor", "Plateosaurus", "Coelophysis", "Herrerasaurus"]),
      },
      {
        bucket: card("ages-b1", "Jurassic"),
        items: cards("ages1-", ["Stegosaurus", "Diplodocus", "Brachiosaurus", "Allosaurus"]),
      },
      {
        bucket: card("ages-b2", "Cretaceous"),
        items: cards("ages2-", ["T. rex", "Triceratops", "Velociraptor", "Ankylosaurus"]),
      },
    ],
  },
  first: {
    kind: "order", id: "fossil-first", prompt: "Who lived first? Oldest goes first.",
    explain: "Triassic, then Jurassic, then Cretaceous.",
    sequences: [
      cards("first0-", ["Eoraptor", "Stegosaurus", "T. rex"]),
      cards("first1-", ["Plateosaurus", "Diplodocus", "Triceratops"]),
      cards("first2-", ["Coelophysis", "Allosaurus", "Velociraptor"]),
      cards("first3-", ["Herrerasaurus", "Brachiosaurus", "Ankylosaurus"]),
      cards("first4-", ["Eoraptor", "Allosaurus", "Triceratops"]),
      cards("first5-", ["Plateosaurus", "Stegosaurus", "Velociraptor"]),
    ],
  },
  sizes: {
    kind: "order", id: "fossil-sizes", prompt: "Shortest to longest, nose to tail",
    explain: "Velociraptor was small. Diplodocus was enormous.",
    sequences: [
      cards("sizes0-", ["Compsognathus", "Velociraptor", "Triceratops", "Diplodocus"]),
      cards("sizes1-", ["Velociraptor", "Ankylosaurus", "T. rex", "Diplodocus"]),
      cards("sizes2-", ["Compsognathus", "Ankylosaurus", "Brachiosaurus"]),
      cards("sizes3-", ["Velociraptor", "Triceratops", "Brachiosaurus"]),
      cards("sizes4-", ["Compsognathus", "T. rex", "Diplodocus"]),
      cards("sizes5-", ["Compsognathus", "Velociraptor", "Ankylosaurus", "T. rex"]),
    ],
  },
  names: {
    kind: "pairs", id: "fossil-names", prompt: "What does the name mean?",
    explain: "Dinosaur names often tell what the animal looked like.",
    pairs: pairs("names", [
      ["Triceratops", "Three-horned face"],
      ["Tyrannosaurus", "Tyrant lizard"],
      ["Velociraptor", "Swift thief"],
      ["Stegosaurus", "Roofed lizard"],
      ["Brachiosaurus", "Arm lizard"],
      ["Spinosaurus", "Spine lizard"],
      ["Iguanodon", "Iguana tooth"],
      ["Oviraptor", "Egg thief"],
      ["Diplodocus", "Double beam"],
    ]),
  },
  words: {
    kind: "pairs", id: "fossil-words", prompt: "Match each name part to its meaning",
    explain: "Dinosaur names are built from old word parts.",
    pairs: pairs("words", [
      ["tri", "three"],
      ["saurus", "lizard"],
      ["raptor", "thief"],
      ["rex", "king"],
      ["odon", "tooth"],
      ["veloci", "swift"],
      ["cera", "horn"],
      ["ovi", "egg"],
    ]),
  },
  facts: {
    kind: "build", id: "fossil-facts", prompt: "Build a true fossil fact",
    explain: "Fossils tell us about life long, long ago.",
    sentences: [
      { words: ["Birds", "are", "living", "dinosaurs"], decoys: ["swim", "rocks"] },
      { words: ["Fossils", "are", "found", "in", "rock"], decoys: ["soup", "sing"] },
      { words: ["Dinosaurs", "laid", "eggs"], decoys: ["drove", "cars"] },
      { words: ["Footprints", "can", "turn", "to", "stone"], decoys: ["cheese", "jump"] },
      { words: ["Diggers", "use", "soft", "brushes"], decoys: ["loudly", "soup"] },
      { words: ["Mud", "can", "cover", "old", "bones"], decoys: ["sing", "cheese"] },
    ],
  },
  bodies: {
    kind: "build", id: "fossil-bodies", prompt: "Build a true dinosaur sentence",
    explain: "Each dinosaur had its own special body.",
    sentences: [
      { words: ["Triceratops", "had", "three", "horns"], decoys: ["swim", "wheels"] },
      { words: ["Stegosaurus", "had", "plates", "on", "its", "back"], decoys: ["wheels", "sing"] },
      { words: ["Brachiosaurus", "had", "a", "long", "neck"], decoys: ["wheel", "swim"] },
      { words: ["Ankylosaurus", "had", "a", "tail", "club"], decoys: ["wing", "sing"] },
      { words: ["T.", "rex", "had", "sharp", "teeth"], decoys: ["wheels", "sing"] },
      { words: ["Spinosaurus", "liked", "to", "eat", "fish"], decoys: ["bricks", "sing"] },
    ],
  },
} satisfies Record<string, KitTemplate>;

export function fossilKit(...keys: Array<keyof typeof BANK>): KitTemplate[] {
  return keys.map((key) => BANK[key]);
}
