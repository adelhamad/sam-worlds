// Spy School curriculum: secret codes, memory, mirrors, clues, safes, sneaking.
// Units and lessons are DATA. Stage ids are permanent (saves reference them):
// only ever APPEND units or lessons.
import { iconRef } from "../iconNames";
import { defineMechCourse, type MechUnitSeed } from "../mechCourse";
import { spyKit } from "./bank";

const UNITS: MechUnitSeed[] = [
  {
    name: "Secret Codes", icon: iconRef("key"), hue: "#7c8cff", blurb: "Read messages nobody else can!",
    lessons: [
      { name: "Picture Code", tasks: [{ id: "spy-cipher", level: 1 }],
        intro: { demo: { id: "spy-cipher", level: 1 }, title: "Every sign is a letter!", lines: ["Find the sign in the key.", "Write its letter."] } },
      { name: "Sharp Eyes", tasks: [{ id: "spy-cipher", level: 1 }, { id: "spy-recall", level: 1 }],
        intro: { demo: { id: "spy-recall", level: 1 }, title: "Look, then remember!", lines: ["Look as long as you like.", "Then see what is gone."] } },
      { name: "Number Code", tasks: [{ id: "spy-recall", level: 1 }, { id: "spy-cipher", level: 2 }],
        kit: spyKit("morse"),
        intro: { slides: [
          { art: { kind: "icon", name: "bulb" }, title: "Dots and dashes", lines: ["E is one dot. T is one dash.", "I is two dots. M is two dashes."] },
          { art: { kind: "icon", name: "bulb" }, title: "More Morse", lines: ["A is dot dash. N is dash dot.", "S is three dots. O, three dashes."] },
        ] } },
      { name: "Codes Champion", tasks: [{ id: "spy-recall", level: 2 }, { id: "spy-cipher", level: 2 }],
        kit: spyKit("history", "morse"),
        intro: { slides: [
          { art: { kind: "icon", name: "book" }, title: "Old secret codes", lines: ["Julius Caesar swapped letters to hide words.", "SOS is a call for help."] },
          { art: { kind: "icon", name: "hand" }, title: "Codes you can feel", lines: ["Louis Braille was blind.", "His raised dots are read by touch."] },
        ] } },
    ],
    souvenir: { icon: iconRef("key"), name: "Secret Key" },
  },
  {
    name: "Laser Lab", icon: iconRef("laser"), hue: "#ff6e8a", blurb: "Bounce the light with mirrors!",
    lessons: [
      { name: "First Mirror", tasks: [{ id: "spy-laser", level: 1 }],
        intro: { demo: { id: "spy-laser", level: 1 }, title: "Mirrors turn the light!", lines: ["Tap a mirror to turn it.", "Then fire at the gem."] } },
      { name: "Zig-Zag Light", tasks: [{ id: "spy-cipher", level: 2 }, { id: "spy-laser", level: 1 }],
        kit: spyKit("opposites") },
      { name: "More Mirrors", tasks: [{ id: "spy-recall", level: 2 }, { id: "spy-laser", level: 2 }],
        kit: spyKit("compass"),
        intro: { slides: [
          { art: { kind: "icon", name: "compass" }, title: "Find your way", lines: ["The sun rises east and sets west.", "A compass needle points north."] },
        ] } },
      { name: "Laser Champion", tasks: [{ id: "spy-cipher", level: 3 }, { id: "spy-recall", level: 2 }, { id: "spy-laser", level: 2 }],
        kit: spyKit("history", "opposites"),
        intro: { slides: [
          { art: { kind: "icon", name: "flag" }, title: "Sneaky messages", lines: ["Sailors can talk with flags.", "Lemon juice makes secret ink."] },
        ] } },
    ],
    souvenir: { icon: iconRef("crystal"), name: "Laser Gem" },
  },
  {
    name: "Who Is the Spy?", icon: iconRef("fingerprint"), hue: "#5fd6c4", blurb: "Use clues to find the spy!",
    lessons: [
      { name: "Look for Clues", tasks: [{ id: "spy-suspect", level: 1 }],
        intro: { demo: { id: "spy-suspect", level: 1 }, title: "Clues tell you who!", lines: ["Read each clue.", "Turn away who does not fit."] } },
      { name: "Rule Them Out", tasks: [{ id: "spy-laser", level: 2 }, { id: "spy-suspect", level: 1 }],
        kit: spyKit("words"),
        intro: { slides: [
          { art: { kind: "icon", name: "lens" }, title: "Detective words", lines: ["A witness saw what happened.", "A suspect might have done it."] },
          { art: { kind: "icon", name: "mask" }, title: "Spy words", lines: ["A cipher is secret writing.", "A disguise hides who you are."] },
        ] } },
      { name: "Tricky Faces", tasks: [{ id: "spy-cipher", level: 3 }, { id: "spy-suspect", level: 2 }],
        kit: spyKit("feelings"),
        intro: { slides: [
          { art: { kind: "icon", name: "smile" }, title: "Read the clues", lines: ["Faces and bodies show feelings.", "Look closely, then ask kindly."] },
        ] } },
      { name: "Clues Champion", tasks: [{ id: "spy-recall", level: 3 }, { id: "spy-laser", level: 2 }, { id: "spy-suspect", level: 2 }],
        kit: spyKit("senses", "words"),
        intro: { slides: [
          { art: { kind: "icon", name: "eye" }, title: "Notice everything", lines: ["Use your eyes and ears.", "Your hands find clues too."] },
        ] } },
    ],
    souvenir: { icon: iconRef("lens"), name: "Clue Finder" },
  },
  {
    name: "Crack the Safe", icon: iconRef("safe"), hue: "#ffd166", blurb: "Think hard and open it!",
    lessons: [
      { name: "Two Dials", tasks: [{ id: "spy-safe", level: 1 }],
        intro: { demo: { id: "spy-safe", level: 1 }, title: "Every try is a clue!", lines: ["Green: right number, right place.", "Amber: right number, other place."] } },
      { name: "More Clues", tasks: [{ id: "spy-suspect", level: 2 }, { id: "spy-safe", level: 1 }],
        kit: spyKit("pattern"),
        intro: { slides: [
          { art: { kind: "icon", name: "abacus" }, title: "Spot the pattern", lines: ["Find the jump between two numbers.", "Then jump again."] },
        ] } },
      { name: "Three Dials", tasks: [{ id: "spy-laser", level: 3 }, { id: "spy-safe", level: 2 }],
        kit: spyKit("evens"),
        intro: { slides: [
          { art: { kind: "icon", name: "safe" }, title: "Even and odd", lines: ["Even numbers make pairs with none left.", "Odd numbers leave one over."] },
        ] } },
      { name: "Safe Champion", tasks: [{ id: "spy-cipher", level: 3 }, { id: "spy-suspect", level: 3 }, { id: "spy-safe", level: 2 }],
        kit: spyKit("pattern", "case") },
    ],
    souvenir: { icon: iconRef("safe"), name: "Tiny Safe" },
  },
  {
    name: "Sneak In", icon: iconRef("footprints"), hue: "#b794ff", blurb: "Tiptoe past the lamps!",
    lessons: [
      { name: "Stay in the Dark", tasks: [{ id: "spy-sneak", level: 1 }],
        intro: { demo: { id: "spy-sneak", level: 1 }, title: "Stay out of the light!", lines: ["Draw a path with your finger.", "Reach the door in the dark."] } },
      { name: "Get the Key", tasks: [{ id: "spy-recall", level: 3 }, { id: "spy-sneak", level: 1 }],
        kit: spyKit("quiet") },
      { name: "Watch the Lamps", tasks: [{ id: "spy-safe", level: 2 }, { id: "spy-sneak", level: 2 }],
        kit: spyKit("case"),
        intro: { slides: [
          { art: { kind: "icon", name: "footprints" }, title: "Work like a detective", lines: ["First find out what happened.", "Look, follow clues, then tell."] },
        ] } },
      { name: "Sneak Champion", tasks: [{ id: "spy-laser", level: 3 }, { id: "spy-suspect", level: 3 }, { id: "spy-sneak", level: 2 }],
        kit: spyKit("private", "rules"),
        intro: { slides: [
          { art: { kind: "icon", name: "lock" }, title: "Agents keep secrets safe", lines: ["Keep passwords and your address private.", "Grown-ups at home can help you."] },
        ] } },
    ],
    souvenir: { icon: iconRef("lantern"), name: "Night Lamp" },
  },
  {
    name: "Top Agent", icon: iconRef("spyhat"), hue: "#ff9f6e", blurb: "One last big mission!",
    lessons: [
      { name: "Master Codes", tasks: [{ id: "spy-recall", level: 4 }, { id: "spy-cipher", level: 4 }],
        kit: spyKit("ink", "morse"),
        intro: { slides: [
          { art: { kind: "icon", name: "pencil" }, title: "Invisible ink", lines: ["Write with lemon juice and let dry.", "A grown-up warms it. Words appear!"] },
        ] } },
      { name: "Light Maze", tasks: [{ id: "spy-sneak", level: 3 }, { id: "spy-laser", level: 4 }],
        kit: spyKit("compass") },
      { name: "The Big Safe", tasks: [{ id: "spy-suspect", level: 4 }, { id: "spy-safe", level: 3 }],
        kit: spyKit("tell"),
        intro: { slides: [
          { art: { kind: "icon", name: "family" }, title: "Stay safe online", lines: ["Strangers online may not be honest.", "Feel unsure? Tell a grown-up."] },
        ] } },
      { name: "Top Agent Exam", tasks: [{ id: "spy-cipher", level: 4 }, { id: "spy-suspect", level: 4 }, { id: "spy-sneak", level: 4 }, { id: "spy-safe", level: 4 }],
        kit: spyKit("private", "tell") },
    ],
    souvenir: { icon: iconRef("medal"), name: "Agent Medal" },
  },
];

export const SPY_COURSE = defineMechCourse({
  id: "spy", worldId: "spyschool", title: "Spy School", icon: iconRef("spyhat"),
  tagline: "Crack codes like a secret agent!", path: "/spy", hue: "#7c8cff", subject: "think", units: UNITS,
});
