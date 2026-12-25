// Spy School curriculum: secret codes, memory, mirrors, clues, safes, sneaking.
// Units and lessons are DATA. Stage ids are permanent (saves reference them):
// only ever APPEND units or lessons.
import { iconRef } from "../iconNames";
import { defineMechCourse, type MechUnitSeed } from "../mechCourse";

const UNITS: MechUnitSeed[] = [
  {
    name: "Secret Codes", icon: iconRef("key"), hue: "#7c8cff", blurb: "Read messages nobody else can!",
    lessons: [
      { name: "Picture Code", tasks: [{ id: "spy-cipher", level: 1 }],
        intro: { demo: { id: "spy-cipher", level: 1 }, title: "Every sign is a letter!", lines: ["Find the sign in the key.", "Write its letter."] } },
      { name: "Sharp Eyes", tasks: [{ id: "spy-cipher", level: 1 }, { id: "spy-recall", level: 1 }],
        intro: { demo: { id: "spy-recall", level: 1 }, title: "Look, then remember!", lines: ["Look as long as you like.", "Then see what is gone."] } },
      { name: "Number Code", tasks: [{ id: "spy-recall", level: 1 }, { id: "spy-cipher", level: 2 }] },
      { name: "Codes Champion", tasks: [{ id: "spy-recall", level: 2 }, { id: "spy-cipher", level: 2 }] },
    ],
    souvenir: { icon: iconRef("key"), name: "Secret Key" },
  },
  {
    name: "Laser Lab", icon: iconRef("laser"), hue: "#ff6e8a", blurb: "Bounce the light with mirrors!",
    lessons: [
      { name: "First Mirror", tasks: [{ id: "spy-laser", level: 1 }],
        intro: { demo: { id: "spy-laser", level: 1 }, title: "Mirrors turn the light!", lines: ["Tap a mirror to turn it.", "Then fire at the gem."] } },
      { name: "Zig-Zag Light", tasks: [{ id: "spy-cipher", level: 2 }, { id: "spy-laser", level: 1 }] },
      { name: "More Mirrors", tasks: [{ id: "spy-recall", level: 2 }, { id: "spy-laser", level: 2 }] },
      { name: "Laser Champion", tasks: [{ id: "spy-cipher", level: 3 }, { id: "spy-recall", level: 2 }, { id: "spy-laser", level: 2 }] },
    ],
    souvenir: { icon: iconRef("crystal"), name: "Laser Gem" },
  },
  {
    name: "Who Is the Spy?", icon: iconRef("fingerprint"), hue: "#5fd6c4", blurb: "Use clues to find the spy!",
    lessons: [
      { name: "Look for Clues", tasks: [{ id: "spy-suspect", level: 1 }],
        intro: { demo: { id: "spy-suspect", level: 1 }, title: "Clues tell you who!", lines: ["Read each clue.", "Turn away who does not fit."] } },
      { name: "Not This One", tasks: [{ id: "spy-laser", level: 2 }, { id: "spy-suspect", level: 1 }] },
      { name: "Tricky Faces", tasks: [{ id: "spy-cipher", level: 3 }, { id: "spy-suspect", level: 2 }] },
      { name: "Clues Champion", tasks: [{ id: "spy-recall", level: 3 }, { id: "spy-laser", level: 2 }, { id: "spy-suspect", level: 2 }] },
    ],
    souvenir: { icon: iconRef("lens"), name: "Clue Finder" },
  },
  {
    name: "Crack the Safe", icon: iconRef("safe"), hue: "#ffd166", blurb: "Think hard and open it!",
    lessons: [
      { name: "Two Dials", tasks: [{ id: "spy-safe", level: 1 }],
        intro: { demo: { id: "spy-safe", level: 1 }, title: "Every try is a clue!", lines: ["Green means right place.", "Amber means wrong place."] } },
      { name: "More Clues", tasks: [{ id: "spy-suspect", level: 2 }, { id: "spy-safe", level: 1 }] },
      { name: "Three Dials", tasks: [{ id: "spy-laser", level: 3 }, { id: "spy-safe", level: 2 }] },
      { name: "Safe Champion", tasks: [{ id: "spy-cipher", level: 3 }, { id: "spy-suspect", level: 3 }, { id: "spy-safe", level: 2 }] },
    ],
    souvenir: { icon: iconRef("safe"), name: "Tiny Safe" },
  },
  {
    name: "Sneak In", icon: iconRef("footprints"), hue: "#b794ff", blurb: "Tiptoe past the lamps!",
    lessons: [
      { name: "Stay in the Dark", tasks: [{ id: "spy-sneak", level: 1 }],
        intro: { demo: { id: "spy-sneak", level: 1 }, title: "Stay out of the light!", lines: ["Draw a path with your finger.", "Reach the door in the dark."] } },
      { name: "Get the Key", tasks: [{ id: "spy-recall", level: 3 }, { id: "spy-sneak", level: 1 }] },
      { name: "Watch the Lamps", tasks: [{ id: "spy-safe", level: 2 }, { id: "spy-sneak", level: 2 }] },
      { name: "Sneak Champion", tasks: [{ id: "spy-laser", level: 3 }, { id: "spy-suspect", level: 3 }, { id: "spy-sneak", level: 2 }] },
    ],
    souvenir: { icon: iconRef("lantern"), name: "Night Lamp" },
  },
  {
    name: "Top Agent", icon: iconRef("spyhat"), hue: "#ff9f6e", blurb: "One last big mission!",
    lessons: [
      { name: "Master Codes", tasks: [{ id: "spy-recall", level: 4 }, { id: "spy-cipher", level: 4 }] },
      { name: "Light Maze", tasks: [{ id: "spy-sneak", level: 3 }, { id: "spy-laser", level: 4 }] },
      { name: "The Big Safe", tasks: [{ id: "spy-suspect", level: 4 }, { id: "spy-safe", level: 3 }] },
      { name: "Top Agent Exam", tasks: [{ id: "spy-cipher", level: 4 }, { id: "spy-suspect", level: 4 }, { id: "spy-sneak", level: 4 }, { id: "spy-safe", level: 4 }] },
    ],
    souvenir: { icon: iconRef("medal"), name: "Agent Medal" },
  },
];

export const SPY_COURSE = defineMechCourse({
  id: "spy", worldId: "spyschool", title: "Spy School", icon: iconRef("spyhat"),
  tagline: "Crack codes like a secret agent!", path: "/spy", hue: "#7c8cff", subject: "think", units: UNITS,
});
