# Print Lab — the 3D printing course

`/print`, course id `print`, world id `printlab`. 38 lessons in 9 units: how a real (FDM) 3D
printer works, thinking in layers, why prints go badly and how to cure them, designing
(blocks, spun outlines, code), asking an AI exactly and checking its work, and one trip from
an idea to a real print. Chess pieces are the running example. The goal is that Sam thinks
and builds — there is no multiple choice in it.

## For the parent: the first real print

The course is not tied to a brand. It pictures an open-frame "core XY" printer (the head moves
left/right and front/back, the plate moves down), and everything it says holds for any printer
that takes STL files and has a slicer program.

1. In the game: Print Lab → **My Chess Set** → design the pawn → **Check** → **Save**.
   On an iPad the share sheet opens (send the file to your computer); elsewhere it downloads.
2. Open the STL in the printer's slicer (Orca, Flash Studio, Bambu Studio, PrusaSlicer…). Units are mm.
3. PLA plastic, 0.2 mm layers, about 15 % infill, standing up as it is. Add a brim if the piece is
   tall and thin. Supports only if the Check page showed "hangs in the air".
4. Print ONE pawn first, before a whole set. If something looks odd, look for it together in
   unit 4 (Print Doctor): it is about exactly that.
5. Safety: nozzle about 210 °C, plate about 60 °C, moving parts. An adult starts prints, takes them
   off after cooling, and the room gets fresh air. The course says the same in "Safe Hands".

**Magic Piece** (one piece that fits all): one body with a 7 mm peg, 26 tops that push onto it — the six chess
pieces, fancy ones, and fun ones (cat, ghost, rocket…). Print the body once, then any tops; "Save all 6 chess tops"
gives a whole family. Fit depends on the printer: print ONE body and ONE top first. Too tight → choose Fit "Easy"
(0.3 mm of air; Normal 0.2, Snug 0.1) and print the tops again, the body stays. **Toy Box**: spinner, rocket,
snowman, pot, robot, dinosaur, castle, and ten just for fun: car, boat, house, lighthouse, penguin, sea animal, cat,
crown, trophy, tree. All are shaped to print without supports. Units 1–6 open the rocket,
snowman, pot, robot, dinosaur and castle; everything else is open from the start.

"Ask an AI" (after unit 8) writes a precise request for his piece. The game never contacts an AI:
the text is only copied, to be used by a grown-up together with him.

Parent Section → courses: unlock every studio piece, download any STL, tick prints, reset the
studio, see which shows he watched or skipped, and allow plain skipping.

## Where things are

| Piece | Where |
|---|---|
| Curriculum, card questions, show scripts | `src/content/print/{units,bank,shows}.ts` |
| Contract, judge, block maths | `src/engine/print/{types,judge,vox}.ts` |
| Generators, lesson planner | `src/engine/print/` |
| Solids → triangles; chess pieces | `src/engine/print/{mesh,pieces,outline}.ts` |
| Studio: design, check, STL | `src/engine/print/{design,designHeads,designCheck,stl}.ts`, state `src/state/print.ts` |
| Magic Piece and Toy Box: shapes, save, check | `src/engine/print/{toys,magic,funTops,toyShapes,toyFun}.ts`; screens `src/modules/tour/print/studio/toys/` (`/print/studio?v=toys`, `?t=magic`); words `src/strings/print/toys.ts`; audit `bun run audit:toys` |
| 3D viewer (three.js, own lazy chunk) | `src/modules/tour/print/three/` — contract `api.ts`, component `PrintCanvas` |
| Puzzle widgets | `src/modules/tour/print/widgets/<Task>Widget.tsx`, dispatcher `PrintExercise.tsx` |
| Shows | `src/modules/tour/print/shows/{early,late}/` (units 1–4, 5–9) |
| Studio screens | `src/modules/tour/print/studio/` (route `/print/studio`) |
| Words | `src/strings/print/` |
| Audits | `scripts/audit-print*.ts`; bot solvers `scripts/bot-print.mjs` |

Axes everywhere: x = right, y = back, z = up, millimetres. The preview and the STL file are made from
the **same triangles** (`mesh.ts`), and the audit proves every solid is watertight: what he sees is
what he prints. Only `PrintCanvas` and its handle are used outside `three/`; nothing else imports three.

## Puzzle kinds

`parts` (rebuild the printer), `drive` (X, Y, Z), `path` (one unbroken line), `stack` (slices, bottom
first), `slice` (find the cut), `support` (what would droop?), `turn` (tip it so nothing droops),
`doctor` (one knob cures the print), `copy` / `views` (cubes from a model / from three shadows), `spin`
(outline → round piece), `code` (numbers in a tiny OpenSCAD program), `ask` (a complete request),
`fix` (inspect what the AI made, say what to change).

What is simplified on purpose: a block needs plastic below or diagonally below (the 45° rule; real
printers can also bridge short gaps), `cube` is drawn centred, each sick print has one cause.

## Extending it

- Append units or lessons in `units.ts`; never rename or reorder (stage ids are saved).
- A new show = a key in `PrintIntroKey`, a script in `shows.ts`, a stage in `shows/late/`.
- A new puzzle = a payload in `types.ts`, a verdict in `judge.ts`, a generator, a widget, an audit rule, a bot solver.
- A new Magic top = an id at the end of `FUN_TOPS`, a shape in `funTops.ts`, a word in `strings/print/toys.ts`. It gets its hole, files and audit by itself.
- A new toy = an id at the end of `TOYS`, a line in `TOY_SPECS`, a shape in `toyFun.ts`, words, and its unit in `TOY_UNIT` (`src/state/print.ts`). The shelf, the check, the files and the Parent Section list it by themselves. Never rename ids: saves hold them.
- Benches (`bun run dev`): `/#/tour/lab/print?task=spin&seed=3&d=0.5`, `/#/tour/lab/print3d`, `/#/tour/lab/films?show=machine&beat=2`.
