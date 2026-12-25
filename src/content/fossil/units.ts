// Fossil Hunters curriculum: map reading, clue digging, skeletons, measuring, tracks, brushing.
// Units and lessons are DATA. Stage ids are permanent (saves reference them):
// only ever APPEND units or lessons.
import { iconRef } from "../iconNames";
import { defineMechCourse, type MechUnitSeed } from "../mechCourse";
import { fossilKit } from "./bank";

const UNITS: MechUnitSeed[] = [
  {
    name: "Dig Site", icon: iconRef("map"), hue: "#e0a35c", blurb: "Read the map and dig!",
    lessons: [
      { name: "Find the Square", tasks: [{ id: "fossil-map", level: 1 }],
        intro: { demo: { id: "fossil-map", level: 1 }, title: "Read the dig map!", lines: ["Go across first.", "Then go up."] } },
      { name: "Hidden Bones", tasks: [{ id: "fossil-map", level: 1 }, { id: "fossil-find", level: 1 }],
        intro: { demo: { id: "fossil-find", level: 1 }, title: "The numbers are clues!", lines: ["Each number counts hidden bones.", "Mark every bone square."] } },
      { name: "Steps from Camp", tasks: [{ id: "fossil-map", level: 2 }, { id: "fossil-find", level: 1 }],
        kit: fossilKit("tools"),
        intro: { slides: [
          { art: { kind: "icon", name: "brush" }, title: "Meet the digger tools", lines: ["A brush sweeps. A hammer cracks rock.", "A sieve catches tiny teeth."] },
        ] } },
      { name: "Dig Champion", tasks: [{ id: "fossil-map", level: 2 }, { id: "fossil-find", level: 2 }],
        kit: fossilKit("dig", "tools"),
        intro: { slides: [
          { art: { kind: "icon", name: "fossil" }, title: "Digging takes care", lines: ["Bones get a plaster coat first.", "Then they ride to the lab."] },
        ] } },
    ],
    souvenir: { icon: iconRef("compass"), name: "Digger's Compass" },
  },
  {
    name: "Bone Builder", icon: iconRef("bone"), hue: "#6ea8ff", blurb: "Put a dinosaur back together!",
    lessons: [
      { name: "First Skeleton", tasks: [{ id: "fossil-build", level: 1 }],
        intro: { demo: { id: "fossil-build", level: 1 }, title: "Every bone has a place!", lines: ["Drag a bone to its shape.", "Skull, ribs, legs, tail."] } },
      { name: "Measure the Bone", tasks: [{ id: "fossil-build", level: 1 }, { id: "fossil-measure", level: 1 }],
        intro: { demo: { id: "fossil-measure", level: 1 }, title: "Measure the bone!", lines: ["Line up the start with zero.", "Read the number at the end."] } },
      { name: "Mixed-up Bones", tasks: [{ id: "fossil-measure", level: 1 }, { id: "fossil-build", level: 2 }],
        kit: fossilKit("who"),
        intro: { slides: [
          { art: { kind: "icon", name: "dino" }, title: "Know your dinosaurs", lines: ["Stegosaurus had plates on its back.", "Spinosaurus had a sail."] },
          { art: { kind: "icon", name: "lens" }, title: "More clues", lines: ["Parasaurolophus had a long head crest.", "Velociraptor had feathers."] },
        ] } },
      { name: "Builder Champion", tasks: [{ id: "fossil-find", level: 2 }, { id: "fossil-measure", level: 2 }, { id: "fossil-build", level: 2 }],
        kit: fossilKit("body"),
        intro: { slides: [
          { art: { kind: "icon", name: "bone" }, title: "Parts have jobs", lines: ["A tail club could whack.", "A beak could snip plants."] },
        ] } },
    ],
    souvenir: { icon: iconRef("bone"), name: "Lucky Bone" },
  },
  {
    name: "Big Footprints", icon: iconRef("footprints"), hue: "#5fd68b", blurb: "Follow the dinosaur tracks!",
    lessons: [
      { name: "Follow the Trail", tasks: [{ id: "fossil-tracks", level: 1 }],
        intro: { demo: { id: "fossil-tracks", level: 1 }, title: "Footprints make a pattern!", lines: ["Look how the steps go.", "Tap where the next one lands."] } },
      { name: "Turning Trails", tasks: [{ id: "fossil-map", level: 2 }, { id: "fossil-tracks", level: 1 }],
        kit: fossilKit("traces"),
        intro: { slides: [
          { art: { kind: "icon", name: "footprints" }, title: "Two kinds of fossil", lines: ["Bones and teeth are body fossils.", "Footprints and poo are trace fossils."] },
        ] } },
      { name: "Track Detective", tasks: [{ id: "fossil-measure", level: 2 }, { id: "fossil-tracks", level: 2 }] },
      { name: "Tracks Champion", tasks: [{ id: "fossil-map", level: 3 }, { id: "fossil-find", level: 2 }, { id: "fossil-tracks", level: 2 }],
        kit: fossilKit("traces", "facts"),
        intro: { slides: [
          { art: { kind: "icon", name: "bird" }, title: "Birds are dinosaurs", lines: ["Birds came from small meat-eating dinosaurs.", "So dinosaurs are still here!"] },
        ] } },
    ],
    souvenir: { icon: iconRef("footprints"), name: "Giant Footprint" },
  },
  {
    name: "Dust It Off", icon: iconRef("brush"), hue: "#ff9f6e", blurb: "Brush the sand away gently!",
    lessons: [
      { name: "Gentle Brush", tasks: [{ id: "fossil-brush", level: 1 }],
        intro: { demo: { id: "fossil-brush", level: 1 }, title: "Brush the sand away!", lines: ["Rub with your finger.", "Which dinosaur is hiding?"] } },
      { name: "Who Is It?", tasks: [{ id: "fossil-build", level: 2 }, { id: "fossil-brush", level: 1 }] },
      { name: "Tricky Fossils", tasks: [{ id: "fossil-find", level: 3 }, { id: "fossil-brush", level: 2 }],
        kit: fossilKit("forms"),
        intro: { slides: [
          { art: { kind: "icon", name: "fossil" }, title: "How fossils form", lines: ["Mud and sand cover a bone.", "Slowly, it turns to stone."] },
        ] } },
      { name: "Dusty Champion", tasks: [{ id: "fossil-measure", level: 3 }, { id: "fossil-tracks", level: 2 }, { id: "fossil-brush", level: 2 }],
        kit: fossilKit("forms", "facts") },
    ],
    souvenir: { icon: iconRef("brush"), name: "Golden Brush" },
  },
  {
    name: "Dino Life", icon: iconRef("dino"), hue: "#b794ff", blurb: "What did they eat? Who came first?",
    lessons: [
      { name: "Plants or Meat", tasks: [{ id: "fossil-brush", level: 2 }, { id: "fossil-build", level: 3 }],
        kit: fossilKit("eats", "clues"),
        intro: { slides: [
          { art: { kind: "icon", name: "leaf" }, title: "Plant eaters", lines: ["Triceratops and Diplodocus ate plants.", "Stegosaurus and Iguanodon did too."] },
          { art: { kind: "icon", name: "meat" }, title: "Meat eaters", lines: ["T. rex and Allosaurus ate meat.", "Their teeth were big and sharp."] },
        ] } },
      { name: "Longest and Tallest", tasks: [{ id: "fossil-measure", level: 3 }, { id: "fossil-map", level: 3 }],
        kit: fossilKit("sizes"),
        intro: { slides: [
          { art: { kind: "icon", name: "ruler" }, title: "Small ones", lines: ["Compsognathus was about as big as a chicken.", "Velociraptor was bigger."] },
          { art: { kind: "icon", name: "dino" }, title: "Big ones", lines: ["Triceratops was big. T. rex was longer.", "Brachiosaurus and Diplodocus were far longer."] },
        ] } },
      { name: "Long, Long Ago", tasks: [{ id: "fossil-tracks", level: 3 }, { id: "fossil-build", level: 3 }],
        kit: fossilKit("ages", "first"),
        intro: { slides: [
          { art: { kind: "icon", name: "hourglass" }, title: "Triassic came first", lines: ["Eoraptor, Plateosaurus, Coelophysis, Herrerasaurus."] },
          { art: { kind: "icon", name: "hourglass" }, title: "Then the Jurassic", lines: ["Stegosaurus, Diplodocus, Brachiosaurus, Allosaurus."] },
          { art: { kind: "icon", name: "hourglass" }, title: "Last, the Cretaceous", lines: ["T. rex, Triceratops, Velociraptor, Ankylosaurus."] },
        ] } },
      { name: "Dino Life Champion", tasks: [{ id: "fossil-brush", level: 3 }, { id: "fossil-find", level: 3 }, { id: "fossil-tracks", level: 3 }],
        kit: fossilKit("eats", "first") },
    ],
    souvenir: { icon: iconRef("dino"), name: "Little Dino" },
  },
  {
    name: "Museum Day", icon: iconRef("columns"), hue: "#ffd166", blurb: "Open your very own dinosaur hall!",
    lessons: [
      { name: "Big Dig", tasks: [{ id: "fossil-map", level: 4 }, { id: "fossil-find", level: 4 }],
        kit: fossilKit("names"),
        intro: { slides: [
          { art: { kind: "icon", name: "book" }, title: "Names tell stories", lines: ["Triceratops means three-horned face.", "Velociraptor means swift thief."] },
          { art: { kind: "icon", name: "book" }, title: "More dino names", lines: ["Stegosaurus: roofed lizard. Spinosaurus: spine lizard.", "Brachiosaurus: arm lizard. Diplodocus: double beam."] },
        ] } },
      { name: "Giant Bones", tasks: [{ id: "fossil-measure", level: 4 }, { id: "fossil-build", level: 4 }],
        kit: fossilKit("sizes", "bodies") },
      { name: "Night Tracks", tasks: [{ id: "fossil-brush", level: 3 }, { id: "fossil-tracks", level: 4 }],
        kit: fossilKit("words"),
        intro: { slides: [
          { art: { kind: "icon", name: "key" }, title: "Crack the names", lines: ["Tri means three. Saurus means lizard.", "Rex means king. Odon means tooth."] },
          { art: { kind: "icon", name: "key" }, title: "More name parts", lines: ["Veloci means swift. Raptor means thief.", "Cera means horn. Ovi means egg."] },
        ] } },
      { name: "Museum Champion", tasks: [{ id: "fossil-map", level: 4 }, { id: "fossil-brush", level: 4 }, { id: "fossil-find", level: 4 }, { id: "fossil-build", level: 4 }],
        kit: fossilKit("names", "bodies") },
    ],
    souvenir: { icon: iconRef("trophy"), name: "Museum Cup" },
  },
];

export const FOSSIL_COURSE = defineMechCourse({
  id: "fossil", worldId: "fossilhunters", title: "Fossil Hunters", icon: iconRef("bone"),
  tagline: "Dig up dinosaurs with Pogo!", path: "/fossil", hue: "#e0a35c", subject: "explore", units: UNITS,
});
