// Fossil Hunters curriculum: map reading, clue digging, skeletons, measuring, tracks, brushing.
// Units and lessons are DATA. Stage ids are permanent (saves reference them):
// only ever APPEND units or lessons.
import { iconRef } from "../iconNames";
import { defineMechCourse, type MechUnitSeed } from "../mechCourse";

const UNITS: MechUnitSeed[] = [
  {
    name: "Dig Site", icon: iconRef("map"), hue: "#e0a35c", blurb: "Read the map and dig!",
    lessons: [
      { name: "Find the Square", tasks: [{ id: "fossil-map", level: 1 }],
        intro: { demo: { id: "fossil-map", level: 1 }, title: "Read the dig map!", lines: ["Go across first.", "Then go up."] } },
      { name: "Hidden Bones", tasks: [{ id: "fossil-map", level: 1 }, { id: "fossil-find", level: 1 }],
        intro: { demo: { id: "fossil-find", level: 1 }, title: "The numbers are clues!", lines: ["Each number counts hidden bones.", "Mark every bone square."] } },
      { name: "Steps from Camp", tasks: [{ id: "fossil-map", level: 2 }, { id: "fossil-find", level: 1 }] },
      { name: "Dig Champion", tasks: [{ id: "fossil-map", level: 2 }, { id: "fossil-find", level: 2 }] },
    ],
    souvenir: { icon: iconRef("compass"), name: "Digger's Compass" },
  },
  {
    name: "Bone Builder", icon: iconRef("bone"), hue: "#6ea8ff", blurb: "Put a dinosaur back together!",
    lessons: [
      { name: "First Skeleton", tasks: [{ id: "fossil-build", level: 1 }],
        intro: { demo: { id: "fossil-build", level: 1 }, title: "Every bone has a place!", lines: ["Drag a bone to its shape.", "Skull, ribs, legs, tail."] } },
      { name: "How Long?", tasks: [{ id: "fossil-build", level: 1 }, { id: "fossil-measure", level: 1 }],
        intro: { demo: { id: "fossil-measure", level: 1 }, title: "Measure the bone!", lines: ["Line up the start with zero.", "Read the number at the end."] } },
      { name: "Mixed-up Bones", tasks: [{ id: "fossil-measure", level: 1 }, { id: "fossil-build", level: 2 }] },
      { name: "Builder Champion", tasks: [{ id: "fossil-find", level: 2 }, { id: "fossil-measure", level: 2 }, { id: "fossil-build", level: 2 }] },
    ],
    souvenir: { icon: iconRef("bone"), name: "Lucky Bone" },
  },
  {
    name: "Big Footprints", icon: iconRef("footprints"), hue: "#5fd68b", blurb: "Follow the dinosaur tracks!",
    lessons: [
      { name: "Follow the Trail", tasks: [{ id: "fossil-tracks", level: 1 }],
        intro: { demo: { id: "fossil-tracks", level: 1 }, title: "Footprints make a pattern!", lines: ["Look how the steps go.", "Tap where the next one lands."] } },
      { name: "Turning Trails", tasks: [{ id: "fossil-map", level: 2 }, { id: "fossil-tracks", level: 1 }] },
      { name: "Track Detective", tasks: [{ id: "fossil-measure", level: 2 }, { id: "fossil-tracks", level: 2 }] },
      { name: "Tracks Champion", tasks: [{ id: "fossil-map", level: 3 }, { id: "fossil-find", level: 2 }, { id: "fossil-tracks", level: 2 }] },
    ],
    souvenir: { icon: iconRef("footprints"), name: "Giant Footprint" },
  },
  {
    name: "Dust It Off", icon: iconRef("brush"), hue: "#ff9f6e", blurb: "Brush the sand away gently!",
    lessons: [
      { name: "Gentle Brush", tasks: [{ id: "fossil-brush", level: 1 }],
        intro: { demo: { id: "fossil-brush", level: 1 }, title: "Brush the sand away!", lines: ["Rub with your finger.", "Which dinosaur is hiding?"] } },
      { name: "Who Is It?", tasks: [{ id: "fossil-build", level: 2 }, { id: "fossil-brush", level: 1 }] },
      { name: "Tricky Fossils", tasks: [{ id: "fossil-find", level: 3 }, { id: "fossil-brush", level: 2 }] },
      { name: "Dusty Champion", tasks: [{ id: "fossil-measure", level: 3 }, { id: "fossil-tracks", level: 2 }, { id: "fossil-brush", level: 2 }] },
    ],
    souvenir: { icon: iconRef("brush"), name: "Golden Brush" },
  },
  {
    name: "Dinosaur Lives", icon: iconRef("dino"), hue: "#b794ff", blurb: "What they ate and how they lived!",
    lessons: [
      { name: "Plants or Meat", tasks: [{ id: "fossil-brush", level: 2 }, { id: "fossil-build", level: 3 }] },
      { name: "Longest and Tallest", tasks: [{ id: "fossil-measure", level: 3 }, { id: "fossil-map", level: 3 }] },
      { name: "Long, Long Ago", tasks: [{ id: "fossil-tracks", level: 3 }, { id: "fossil-build", level: 3 }] },
      { name: "Dino Life Champion", tasks: [{ id: "fossil-brush", level: 3 }, { id: "fossil-find", level: 3 }, { id: "fossil-tracks", level: 3 }] },
    ],
    souvenir: { icon: iconRef("dino"), name: "Little Dino" },
  },
  {
    name: "Museum Day", icon: iconRef("columns"), hue: "#ffd166", blurb: "Open your own dinosaur hall!",
    lessons: [
      { name: "Big Dig", tasks: [{ id: "fossil-map", level: 4 }, { id: "fossil-find", level: 4 }] },
      { name: "The Giant", tasks: [{ id: "fossil-measure", level: 4 }, { id: "fossil-build", level: 4 }] },
      { name: "Night Tracks", tasks: [{ id: "fossil-brush", level: 3 }, { id: "fossil-tracks", level: 4 }] },
      { name: "Museum Champion", tasks: [{ id: "fossil-map", level: 4 }, { id: "fossil-brush", level: 4 }, { id: "fossil-find", level: 4 }, { id: "fossil-build", level: 4 }] },
    ],
    souvenir: { icon: iconRef("trophy"), name: "Museum Cup" },
  },
];

export const FOSSIL_COURSE = defineMechCourse({
  id: "fossil", worldId: "fossilhunters", title: "Fossil Hunters", icon: iconRef("bone"),
  tagline: "Dig up dinosaurs with Pogo!", path: "/fossil", hue: "#e0a35c", subject: "explore", units: UNITS,
});
