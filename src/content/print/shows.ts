// Print Lab — the scripts of its shows (interactive films), as DATA. Each beat
// is one line of Pogo's; `ask` is what the child does before the film goes on.
// The comment behind a beat is the stage direction for modules/tour/print/shows/.
// Lines: ≤ 14 simple words, and TRUE of a real printer (PLA plastic).
import type { PrintIntroKey } from "../../engine/print/types";
import type { ShowBeat } from "../../modules/tour/show/types";
import { persona } from "../../persona.config";

export interface PrintShowScript {
  /** ≤ 5 words. */
  title: string;
  beats: ShowBeat[];
}

const sam = persona.name;

export const PRINT_SHOWS: Record<PrintIntroKey, PrintShowScript> = {
  // ------------------------------------------------ unit 1: Meet the Printer
  machine: {
    title: "The Making Machine",
    beats: [
      { id: "lost", say: `Oh no, ${sam}! My chess set lost all its pieces!`, mood: "worried" }, // an empty chess board, Pogo-sized; one lonely king tips over
      { id: "idea", say: "Let's not buy new ones. Let's MAKE them!", mood: "wow" }, // the printer rises out of the dark, lights come on
      { id: "start", say: "This robot is a 3D printer. Wake it up!", ask: "Tap the screen to start!" }, // glow the screen; tapping starts it
      { id: "melt", say: "It melts plastic string, and draws with it. Like hot glue!" }, // close-up: string goes in, hot bead comes out, glowing tip
      { id: "layers", say: "It draws one thin layer, then another on top.", ask: "Press and hold to print!" }, // holding grows a pawn layer by layer; letting go pauses
      { id: "pawn", say: "A pawn! It was only an idea. Now it is real.", mood: "cheer" }, // the pawn turns in the light, hops onto the board
      { id: "promise", say: "Finish a unit, and you unlock a new chess piece!" }, // the board with 6 shadows; the pawn's lights up
    ],
  },
  axes: {
    title: "Three Ways to Move",
    beats: [
      { id: "how", say: "How does the nozzle know where to go?", mood: "think" }, // nozzle looks around, lost
      { id: "x", say: "X means left and right.", ask: "Push the X arrow!" }, // only X arrow works; nozzle slides, red-pink trail
      { id: "y", say: "Y means front and back.", ask: "Push the Y arrow!" }, // green
      { id: "z", say: "Z means up and down. That is the third D!", ask: "Push the Z arrow!" }, // blue
      { id: "code", say: "X 3, Y 1, Z 2. Three numbers find any spot!", mood: "wow" }, // the three numbers appear one by one as it travels
      { id: "try", say: "Now fly it yourself. Catch the star!", ask: "Move the nozzle to the star!" }, // free drive on a 3-step grid, star 2 moves away
    ],
  },
  line: {
    title: "One Long Line",
    beats: [
      { id: "ant", say: "Look very close. Every layer is just one long line!" }, // zoom from a finished pawn into the lines of one layer
      { id: "thin", say: "The line is thinner than a grain of rice." }, // rice grain (about 2 mm) beside a 0.4 mm line
      { id: "draw", say: "The nozzle goes round and round, and fills it in.", ask: "Drag to fill the layer!" }, // small spiral he draws with a finger
      { id: "gap", say: "Oops! If we miss a spot, there is a hole.", mood: "oops" }, // same layer with one gap; light shines through
      { id: "cool", say: "Hot plastic sticks to the layer below. Then it cools, hard.", ask: "Tap the fan to cool it!" }, // bead goes from orange glow to solid colour
    ],
  },
  safety: {
    title: "Maker Rules",
    beats: [
      { id: "hot", say: "This tip is hotter than an oven baking a cake!", mood: "wow" }, // thermometer rises: cake 180, nozzle 210
      { id: "never", say: "So we never touch the nozzle. Even when it looks asleep.", mood: "whoa" }, // a drawn hand comes near, red-orange glow warns, hand goes back
      { id: "bed", say: "The plate is hot too. Wait until it cools.", ask: "Slide the heat down to cool!" }, // he drags the plate thermometer from 60 to 25
      { id: "team", say: "Real makers work in a team. You and a grown-up!" }, // grown-up and child silhouettes, high five
      { id: "ok", say: "Watching is always OK. Who presses start? You, together!", ask: "Press start together!", mood: "proud" }, // two hand prints: he holds both (or taps one after the other)
    ],
  },

  // ------------------------------------------------- unit 2: Layer by Layer
  layers: {
    title: "Secret Slices",
    beats: [
      { id: "bread", say: "Bread is made of slices. So is everything we print!" }, // a loaf falls into slices, then a rook falls into slices
      { id: "peel", say: "Let's look inside this rook.", ask: "Drag to peel off layers!" }, // cut height follows his finger, flat face shown
      { id: "bottom", say: "The bottom slice goes first. Why?", mood: "think" }, // top slice alone in the air wobbles and drops
      { id: "because", say: "Because the next slice needs something to sit on!", mood: "happy" }, // slices stack from the bottom, clack clack clack
      { id: "build", say: "You stack this one. Bottom first!", ask: "Tap the slices in order!" }, // 3 slices of a small pyramid
    ],
  },
  slicer: {
    title: "The Slicer",
    beats: [
      { id: "cannot", say: "A printer cannot see a rook. It only knows flat slices." }, // printer screen shows a question mark at a 3D rook, then a slice: tick
      { id: "meet", say: "So a program called a SLICER cuts the model up." }, // see-through sheet sweeps up; slices fly out to the side
      { id: "slide", say: "Move the sheet up. See the slice change!", ask: "Slide the sheet to the top!" }, // live 2D slice beside the model
      { id: "guess", say: "Which part of a pawn makes the biggest circle?", ask: "Stop the sheet there!" }, // done when the plane is at the base (largest radius)
      { id: "send", say: "Then the printer gets a long list of moves. Go!", mood: "zoom" }, // slices stream into the printer, it starts
    ],
  },
  thin: {
    title: "Thin or Thick?",
    beats: [
      { id: "stairs", say: "Thick layers look like stairs. Thin layers look smooth." }, // same ball twice: thick and thin layers
      { id: "try", say: "Change the layers. What do you see?", ask: "Slide from thick to thin!" }, // one ball, slider thick <-> thin
      { id: "time", say: "But thin layers need many more trips!", mood: "sleep" }, // race: two printers, the thick one is done first
      { id: "count", say: "A tower of 10, in layers of 2. That is 5 layers!" }, // ruler and counting layers 1..5
      { id: "choose", say: "Fast or smooth? The maker decides. That is you!", ask: "Pick one and print it!", mood: "proud" }, // two buttons, both fine; prints that one
    ],
  },

  // ------------------------------------------------ unit 3: Will It Stand?
  gravity: {
    title: "Plastic Can't Float",
    beats: [
      { id: "arm", say: "Let's print a robot with one arm out.", ask: "Press and hold to print!" }, // arm prints in thin air and sags into noodles
      { id: "spaghetti", say: "Spaghetti! There was nothing under the arm.", mood: "splat" }, // noodle pile, Pogo with a noodle on his head
      { id: "rule", say: "Hot plastic needs something below to hold it." }, // side view blocks, arrows down
      { id: "slope", say: "A small step sideways is fine. The layer below still helps." }, // slope of blocks, one step each: holds
      { id: "find", say: "Which block here has no help?", ask: "Tap the block that would droop!" }, // small side view, one drooping block
    ],
  },
  tumble: {
    title: "Tip It Over",
    beats: [
      { id: "t", say: "This letter T has two arms with nothing below.", mood: "think" }, // T standing, arms amber
      { id: "tip", say: "What if we lay it down?", ask: "Tip it on its side… or its head!" }, // tip buttons; drooping blocks amber → none
      { id: "wow", say: "No arms in the air! Same T, no trouble.", mood: "wow" }, // prints cleanly
      { id: "free", say: "Turning it costs nothing. Thinking first saves plastic!" }, // pile of support plastic saved
      { id: "you", say: "Makers always ask: which side goes down?", ask: "Tip the table the smart way!" }, // table: legs up is best
    ],
  },
  posts: {
    title: "Helper Posts",
    beats: [
      { id: "cant", say: "Some shapes droop, whichever way you turn them." }, // a shape turning, always some amber
      { id: "post", say: "Then we print helper posts. They are called SUPPORTS.", ask: "Tap to grow the posts!" }, // posts grow under the arm
      { id: "hold", say: "The posts hold the arm while it is soft." }, // arm prints on the posts
      { id: "snap", say: "When it is cool, snap them off!", ask: "Swipe the posts away!" }, // snap snap, crumbs
      { id: "few", say: "Posts use extra plastic. So we use only what we need." }, // posts to a small recycling pile
    ],
  },

  // -------------------------------------------------- unit 4: Print Doctor
  doctor: {
    title: "The Print Doctor",
    beats: [
      { id: "sick", say: "Real prints go funny sometimes. Even for experts!", mood: "relieved" }, // parade of three silly prints
      { id: "look", say: "A print doctor looks first. What do you see?", ask: "Drag the lens over the print!" }, // lens reveals hairs
      { id: "think", say: "Thin hairs! The plastic was too runny. Too hot!", mood: "think" }, // nozzle dribbles honey-like string between towers
      { id: "one", say: "Change ONE thing. Then try again.", ask: "Turn the heat down!" }, // dial 250 → 210
      { id: "cured", say: "Cured! Look, think, change one thing, try again.", mood: "cheer" }, // clean reprint; the four words light up in a circle
    ],
  },
  stick: {
    title: "Stick to the Plate",
    beats: [
      { id: "first", say: "The first layer is the most important one." }, // first layer goes down, camera low
      { id: "curl", say: "On a cold plate, corners cool fast and curl up.", mood: "worried" }, // corners lift, box tips
      { id: "warm", say: "A warm plate holds on tight.", ask: "Slide the plate to 60!" }, // corners stay flat
      { id: "gap", say: "Nozzle too high? The line falls loose like a noodle." }, // loose curls
      { id: "just", say: "Too low? It scrapes. Find just right!", ask: "Set the nozzle just right!" }, // 3-step gap slider, side close-up of a nicely squished line
    ],
  },
  heat: {
    title: "Hot, Cold, Fast",
    beats: [
      { id: "honey", say: "Warm honey runs. Cold honey is stiff. Plastic is the same!" }, // two honey spoons, then two nozzles
      { id: "cold", say: "Too cold, and the layers do not hold hands. Crack!", ask: "Pull the tower to test it!" }, // layers split
      { id: "right", say: "About 210 degrees is just right for this plastic." }, // dial lands, tower strong
      { id: "fast", say: "Too fast, and the machine shakes. The walls get wavy.", mood: "dizzy" }, // shaking printer, rippled wall
      { id: "calm", say: "Calm down, printer! Steady is quicker than starting again.", ask: "Turn turbo off!" }, // smooth wall
    ],
  },

  // ------------------------------------------------- unit 5: Block Builder
  cubes: {
    title: "You Are the Designer",
    beats: [
      { id: "before", say: "Before a thing is printed, somebody designs it. Today: you!", mood: "beckon" }, // empty plate, spotlight
      { id: "stack", say: "Start simple. Stack some cubes.", ask: "Tap to build three cubes!" }, // tap plan squares, cubes drop in
      { id: "turn", say: "Always look behind it too!", ask: "Drag to turn it round!" }, // a hidden tower appears at the back
      { id: "hidden", say: "Aha! A tower was hiding at the back.", mood: "wow" }, // hidden tower blinks
      { id: "chair", say: "A few cubes can be a chair, a castle, a dog!" }, // cubes rearrange into the three
    ],
  },
  shadows: {
    title: "Three Shadows",
    beats: [
      { id: "lamp", say: "Shine a lamp on a thing. The shadow shows one side." }, // front lamp, shadow on wall
      { id: "three", say: "Front, side and top. Designers draw all three!", ask: "Tap all three lamps!" }, // three walls light up
      { id: "trick", say: "One shadow can trick you. This looks like a square…" }, // square shadow
      { id: "surprise", say: "…but it is a round can, seen from the side!", mood: "wow" }, // turn: cylinder seen from the side
      { id: "all", say: "Three shadows together tell you much more.", ask: "Turn it to match the shadow!" }, // rotate to the front view
    ],
  },
  ruler: {
    title: "Tiny Steps: Millimetres",
    beats: [
      { id: "ask", say: "How big is a pawn? 'Small' is not a good answer!", mood: "think" }, // pawns of silly sizes: ant, house
      { id: "mm", say: "Makers measure in millimetres. This tiny step is one." }, // ruler zoom, 1 mm marks
      { id: "ten", say: "Ten of them make one centimetre.", ask: "Tap ten little steps!" }, // counting marks 1..10 (hold also counts)
      { id: "size", say: "A real pawn is about 45 millimetres tall.", ask: "Stretch the pawn to 45!" }, // drag height with ruler, lands near 45
      { id: "home", say: "Find a ruler at home. Measure your favourite toy today!", mood: "wave" }, // ruler beside toy car, bear, brick
    ],
  },

  // -------------------------------------------------- unit 6: Spin a Piece
  spin: {
    title: "Spin the Line",
    beats: [
      { id: "secret", say: "Want to know the secret of chess pieces? They are SPUN!", mood: "wow" }, // pawn, bishop, queen spinning like tops
      { id: "half", say: "Draw only half of the outline. Just one side." }, // half pawn outline appears next to an axis
      { id: "go", say: "Now spin it round…", ask: "Swipe to spin it!" }, // sweep grows 0→360
      { id: "vase", say: "Vases, cups and wheels work like this too." }, // three spun things
      { id: "bump", say: "Pull the line out, and it gets fatter all around!", ask: "Pull one row out!" }, // drag a row, live
    ],
  },
  profile: {
    title: "Reading an Outline",
    beats: [
      { id: "wide", say: "Why is every chess piece wide at the bottom?", mood: "think" }, // pieces in a row, bases blink
      { id: "tip", say: "Let's test one with a tiny foot.", ask: "Give it a push!" }, // falls over
      { id: "wide2", say: "A wide foot keeps it standing.", ask: "Now push this one!" }, // wobbles, stands
      { id: "neck", say: "A thin neck looks nice. Too thin, and it snaps." }, // neck cracks
      { id: "head", say: "The head tells you who it is. Foot, neck, head!" }, // three labels light up on a pawn, a bishop and a queen
    ],
  },

  // -------------------------------------------------- unit 7: Code a Shape
  code: {
    title: "Words That Make Things",
    beats: [
      { id: "type", say: "You can make a shape with words. Watch!" }, // cylinder(h=6, r=2); is typed, a cylinder pops up
      { id: "h", say: "The h is its height.", ask: "Make h bigger!" }, // number stepper, live
      { id: "r", say: "The r is how fat it is, from the middle out.", ask: "Make r bigger!" }, // radius arrow from the middle
      { id: "ball", say: "A sphere is a ball. Put it up on top!", ask: "Move the ball up!" }, // translate up: ball rises onto the cylinder
      { id: "pawn", say: "Two lines of code… and that is nearly a pawn!", mood: "wow" }, // morph with a real pawn beside it
    ],
  },
  numbers: {
    title: "One Number, Big Change",
    beats: [
      { id: "why", say: "Why use code? Because changing it is so easy." }, // hand drawing erased again and again vs one number
      { id: "one", say: "Change one number, and it is a tower!", ask: "Turn 3 into 9!" }, // grows
      { id: "army", say: "Do it eight times, and you have eight pawns!", mood: "starry" }, // eight pop onto the plate
      { id: "oops", say: "Too big, and it will not fit the printer. Careful!", mood: "whoa" }, // tower hits the top of the frame
      { id: "test", say: "Guess first. Then change it. Were you right?", ask: "Guess: which one is h = 5?" }, // two cylinders of 5 and 8 with a ruler; both taps teach, the ruler shows it
    ],
  },

  // ----------------------------------------------------- unit 8: Ask the AI
  ai: {
    title: "Meet the AI Helper",
    beats: [
      { id: "who", say: "An AI is a computer helper, like Claude. You ask in words." }, // friendly drawn helper robot, chat bubble
      { id: "can", say: "It can write the shape code for you. Fast!", mood: "zoom" }, // code streams, a piece appears
      { id: "vague", say: "Let's just say: make a chess piece.", ask: "Send it!" }, // result: a giant wobbly odd piece
      { id: "guess", say: "Hm! We did not say which one. So it guessed.", mood: "think" }, // question marks over size, piece, base
      { id: "you", say: "The AI does not see your idea. Only your words." }, // idea bubble over Pogo with a rook; the helper sees only text
      { id: "team", say: "Use it with a grown-up. And never tell it secrets.", mood: "proud" }, // name / address cards go into a locked box
    ],
  },
  exact: {
    title: "Say It Exactly",
    beats: [
      { id: "game", say: "Let's play! I do exactly what you say.", mood: "giggle" }, // Pogo with bread and jam
      { id: "jam", say: "You said: put jam on bread. So I did!", mood: "splat" }, // the whole jar sits on the loaf
      { id: "more", say: "The more you tell, the closer you get.", ask: "Add the words, one by one!" }, // chips: rook · 50 mm tall · flat bottom · 4 gaps; model improves with each
      { id: "five", say: "What is it? How tall? How wide? Which base? What is special?" }, // five question cards line up
      { id: "win", say: "That is exactly my rook!", mood: "cheer" }, // match with the idea bubble
    ],
  },
  check: {
    title: "Check Its Work",
    beats: [
      { id: "sure", say: "The AI says: done! It sounds very sure.", mood: "happy" }, // helper presents a bishop proudly
      { id: "but", say: "But is it right? Turn it and look.", ask: "Drag to look all around!" }, // gap under the head appears
      { id: "float", say: "The head is floating! Plastic cannot do that.", mood: "wow" }, // gap blinks amber
      { id: "tell", say: "AI makes mistakes. So say what to change.", ask: "Send: the head must touch the neck!" }, // head drops onto the neck, click
      { id: "boss", say: "You check. You decide. You are the maker!", mood: "proud" }, // Sam's medal
    ],
  },

  // --------------------------------------------------- unit 9: Make It Real
  journey: {
    title: "From Idea to Hand",
    beats: [
      { id: "idea", say: "Every made thing starts as an idea in somebody's head." }, // bubble with a knight
      { id: "design", say: "Design it. With blocks, a line, code, or the AI.", ask: "Tap your favourite way!" }, // four doors
      { id: "file", say: "Save it as a file called STL. That is the shape." }, // shape becomes a skin of triangles, folds into a file card
      { id: "slice", say: "The slicer cuts it. The printer prints it.", ask: "Drag the file to the printer!" }, // slices, print
      { id: "again", say: "Not perfect? Change it, and print again. That is making!", mood: "determined" }, // version 1, 2, 3 side by side
    ],
  },
  fit: {
    title: "Will It Fit?",
    beats: [
      { id: "peg", say: "A 10 millimetre peg. A 10 millimetre hole.", ask: "Push the peg in!" }, // does not go in
      { id: "stuck", say: "Stuck! Plastic lines always bulge out a tiny bit.", mood: "oops" }, // zoom: rough walls touching
      { id: "gap", say: "So makers leave a tiny gap. As thin as a card.", ask: "Make the hole a bit bigger!" }, // 10 → 10.4
      { id: "slide", say: "Click! It slides in.", mood: "happy" }, // peg goes in
      { id: "square", say: "And the chess piece must fit its square, with room around!" }, // piece on a 50 mm square with 30 mm base
    ],
  },
  real: {
    title: "Print Day!",
    beats: [
      { id: "day", say: "Today is print day. Let's get ready, like a pilot!", mood: "hero" }, // checklist board
      { id: "check", say: "Plate clean? Plastic loaded? Grown-up here?", ask: "Tick all three!" }, // three ticks
      { id: "watch", say: "Watch the first layer. If it sticks, smile!", ask: "Press start!" }, // printer prints his knight/king
      { id: "wait", say: "Good things take time. A pawn may need an hour." }, // clock spins calmly, sun moves over the workshop
      { id: "hand", say: `Cool? Take it off. ${sam}, you MADE this!`, mood: "starry" }, // the piece lands on the full chess set
    ],
  },
};
