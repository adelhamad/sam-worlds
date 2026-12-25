# Pogo's courses — World Tour, Chess Camp, Checkers Club, Print Lab, Code Lab, Tick Tock, Yalla Arabic, Bonjour French

Duolingo-style lesson paths that sit next to the existing worlds (nothing was removed).
**Pogo**, a small alien from Sam's base, is the mascot of all of them:

- **World Tour** (`/tour`) — countries, flags and maps; Sam is the guide showing Pogo Earth.
- **Chess Camp** (`/chess`) — chess from zero for ages 6–10: one unit per piece, then piece
  points and home squares, check, checkmate, and the special moves (castling, en passant,
  picking the piece a pawn becomes).
- **Checkers Club** (`/checkers`) — checkers (English draughts) from zero: stepping on the
  dark squares, jumping, double jumps, crowning a king, then "if you can jump, you must".
- **Print Lab** (`/print`) — how a real 3D printer works, designing for it, asking an AI, and a
  studio that saves STL files of his own chess set: `docs/PRINT_LAB.md`.
- **Code Lab** (`/code`) — thinking like a programmer: steering Pogo on a grid with code
  blocks, reading and debugging programs, loops; plus Course Kit cards (steps in order,
  if-then rules, patterns).
- **Tick Tock** (`/tick`) — telling the time on a real clock face: whole hours to any
  minute, parts of the day, "how much later"; plus Course Kit cards with clock pictures.

Entry point: the home screen (`src/ui/home/`) — Pogo's card says what to do next, daily
quests sit under it and every course is on the course shelf. Lessons play at
`<course path>/lesson/:stageId`. New courses are written with the **Course Kit**
(`docs/COURSE_KIT.md`); the reference course to copy is `src/content/_template/course.ts`.

**No emoji.** The courses do not use emoji: pictures are drawn icons by name
(`src/content/iconNames.ts`, drawn by `src/ui/icons/`), clocks (`src/ui/clock/`), flags, or
words. New content never adds emoji (the kit audit fails on them).

## Why it is built this way

- **A character that reacts** — Pogo hops on a right answer, tilts his head on a miss,
  hands over a gift halfway through every lesson and bounces in to cheer near the end.
- **Built answers, not four buttons** — geography: hear-and-pick, match pairs, build the
  name from tiles, tap the map, sort into continents, paint the flag. Chess: drag pieces
  on a real board (collect the stars in N moves, capture, promote, check, escape,
  checkmate in 1), tap every square a piece can reach, add up piece points, set up the
  back row. Every chess lesson of a new piece opens with a free-play demo.
- **Collecting as you go** — a Star Dust meter fills slot by slot (the same
  accuracy-weighted payout the store pays at the end), plus one gift box per lesson.
- **Spaced repetition** — earlier countries / pieces keep coming back, so course questions
  are `repeatable` and stay out of the global "never repeat" history.
- **Things to own** — passport stamps (geography), a golden piece per chess unit for Sam's
  chess set, a chest and trophy per unit, and "Day N" that only ever grows. No hearts, no
  timers, no streak to lose; a miss is "Almost — look at this." with a teach card.

## How it plugs into the engine

Course lessons are ordinary stages of each course's world (`tour`, `chess`, …), so the
answer-integrity rules (`docs/ANSWER_INTEGRITY.md`), payouts, stars, session restore,
trophies and the Parent Section's world controls apply without course-specific
code. A widget never judges: it serialises what the child did with the helpers in
`engine/*/answers.ts` / `engine/<course>/judge.ts` and the store compares it to
`question.answer`. A miss swaps in a fresh question of the same kind.

| Piece | Where |
|---|---|
| Course registry (routes, units, unlock order) | `src/content/courses.ts`, `courseTypes.ts` |
| Planner registry (one entry per mechanic) | `src/engine/courses/planners.ts` |
| Curricula | `src/content/<course>/units.ts` (`tour`, `chess`, `code`, `tick`), `chess/intros.ts`, `code/intros.ts` |
| Course Kit (data-only courses, cards) | contract + planner `src/engine/kit/`, `defineKitCourse` in `src/content/kitCourse.ts`, widgets `src/modules/tour/kit/`, reference course `src/content/_template/course.ts`, guide `docs/COURSE_KIT.md` |
| Geography planner + payload contract | `src/engine/tour/` (`types.ts`, `planner.ts`) |
| Chess rules, judge, puzzle planner | `src/engine/chess/` (`rules.ts`, `judge.ts`, `types.ts`, `planner.ts`) |
| Checkers rules, judge, solver, planner | `src/engine/checkers/` (`rules.ts`, `judge.ts`, `solver.ts`, `types.ts`, `planner.ts`); curriculum + demos `src/content/checkers/`; widgets `src/modules/tour/checkers/`; board and drawn checkers `src/ui/checkers/` |
| Code Lab puzzles, solver, planner; kit bank | `src/engine/code/`, `src/content/code/bank.ts` |
| Tick Tock clock maths, planner; kit bank | `src/engine/tick/` (`clock.ts`, `planner.ts`), `src/content/tick/bank.ts` |
| Icons (names → drawn art), clock face | `src/content/iconNames.ts`, `src/ui/icons/`, `src/ui/clock/ClockFace.tsx` |
| Home (Pogo's card, course shelf, my things) | `src/ui/home/` |
| Daily quests | `src/engine/quests/`, `src/state/quests.ts` |
| In-lesson rewards (meter, gift, cheer slots) | `src/engine/answers/lessonRewards.ts` |
| Passport / chests / tour days state | `src/state/tour.ts` (rides the settings row) |
| Mascot, confetti, flag; chess pieces and board | `src/ui/tour/`, `src/ui/chess/` |
| Path, passport, chess set, chests | `src/modules/tour/TourPath.tsx`, `src/modules/tour/path/` |
| Lesson player | `src/modules/tour/TourLesson.tsx`, `src/modules/tour/lesson/` |
| Exercise widgets and teach cards | `src/modules/tour/exercises/`, `src/modules/tour/{kit,chess,code,tick}/` |
| Strings | `src/strings/tour.ts`, `src/strings/chess.ts`, `src/strings/checkers.ts`, … |
| Audits (run inside `bun run check`) | `scripts/audit-tour.ts`, `scripts/audit-chess.ts`, `scripts/audit-checkers.ts`, `scripts/audit-code.ts`, `scripts/audit-kit.ts`, … via `scripts/audit-questions.ts` |

Chess specifics: boards are 4–6 squares wide so every square stays a comfortable tap
target on a phone; the child always plays White from the bottom; Black never moves inside
a puzzle; every mission's move budget is the fewest moves that solve it (the audit
re-solves each one).

**Special Moves** (unit 10, `chess-u10-l1..l4`, specials in `src/engine/chess/specialPuzzles.ts`):

- **Rules are opt-in per board**, so every older puzzle plays exactly as before:
  `Position.castle` lists the rooks that may still castle (king and rook unmoved),
  `Position.ep` is the square a pawn just skipped with its two-square step, and
  `Move.promo` names what a pawn becomes (a queen by default; a mission only honours it
  when `MissionPayload.choose` is set). `movePiece` moves the rook when the king castles,
  removes the pawn taken en passant and updates the rights; `legalMoves` adds castling
  (not out of, through or into check, nothing between king and rook).
- **6-wide boards showing one real half of a back row.** Castling on both sides needs 8
  files, and 8 squares across a phone are under 48 px. So a castling board is the king's
  half (files c–h: king on the 3rd square, rook in the right corner, king lands on the
  5th) or the queen's half (files a–f: king on the 5th square, rook in the left corner,
  king lands on the 3rd). The king always stands on his real e-file square. En passant
  and pick-a-piece boards are 6 wide as well (the audit allows 6 for these tasks even in a
  smaller lesson).
- **Tasks**: `spot-castle` (tap every square the king can go, castling included; about a
  third of the boards have a black piece guarding his path, so castling is off — look
  first), `castle` (castle in 1, or move your own knight / bishop out of the way first, or
  deal with a guard), `en-passant` (Black's two-square jump is drawn as an arrow; taking
  the jumper en passant is the only way, with ordinary captures and a pawn that did not
  jump as decoys), `promote-pick` (the pawn reaches the top, a picker offers queen, rook,
  bishop, knight; the new piece must give check — on hard boards only a knight does).
- **Castling is the king's two-square drag**; the rook glides over him (`playKeys` in
  `src/ui/chess/boardTypes.ts`). The shows `castle`, `passant` (Black jumps first,
  then it is his turn) and `pick` are in `content/chess/intros.ts`.

## Checkers Club

Modelled on Chess Camp (a custom-mechanic course: its own planner entry `checkers` in
`src/engine/courses/planners.ts`, payload kinds `checkers-spot` / `checkers-mission`).

- **Rules taught** (English draughts, simplified): checkers live on the dark squares; a
  checker steps one square diagonally forward; it jumps an enemy checker onto the empty
  square behind it; after a jump the same checker must keep jumping while it can (a chain
  is ONE move); reaching the far row crowns it a king (that ends the move), and a king
  steps and jumps both ways. "If you can jump, you must jump" is on only in the last unit
  (`mustJump` in the lesson params) and in "clear the board" missions. No draws, no
  "most captures" rule, and the other side never moves inside a puzzle.
- **Board**: always 6 × 6, so every square is ≥ 48 px on a phone (the bot checks it).
  Only the dark squares are buttons. The child's checkers are coral and move up the board;
  the other side is indigo. Checkers and the king's crown are drawn SVG (`CheckerPiece`).
- **Tasks**: `spot-steps`, `spot-jumps`, `spot-movers` (tap the answers, then CHECK) and the
  missions `stars`, `capture`, `double` (all targets in one move), `crown`, `clear`
  (several of your checkers, must-jump on). A mission's budget is the fewest moves that do
  it (`solver.ts` searches whole moves, chains included, through the judge's own
  simulator); the audit replays every solution and proves no shorter one exists.
- **Units** (`src/content/checkers/units.ts`, stage ids `checkers-uNN-lM`): First Steps,
  Jump!, Double Jumps, Crown a King, Clear the Board — 4 lessons each, a chest and a
  keepsake (drawn icons) per unit. `jumps` / `chains` / `mustJump` per unit keep puzzles
  inside what has been taught (no enemy checkers before jumping, no chains before
  "Double Jumps"). Each new idea opens with a show (`intros.ts`).
- **Prefix**: every class is `ckr-` (`ck-` belongs to Code Lab).

## The language courses

**Yalla Arabic** (spoken Levantine Arabic, `/arabic`) and **Bonjour French** (`/french`)
sit on their own **Languages** shelf at home. They are data: unit files of phrases a
child really says, real-life scenes ("Teta gives you a cookie — what do you say?") and,
for Arabic, the alphabet to read and write. Authoring guide, the Latin spelling scheme
for Arabic and both syllabuses: `docs/LANGUAGES.md`.

| Piece | Where |
|---|---|
| Contract, planner, answer helpers | `src/engine/lang/` (`types.ts`, `planner.ts`, `tasks.ts`, `cards.ts`, `answers.ts`) |
| Course builder | `src/content/langCourse.ts` (`defineLangCourse`), registry `src/content/langCourses.ts` |
| Content | `src/content/arabic/` (`course.ts`, `alphabet.ts`, `units/uNN.ts`), `src/content/french/` |
| Widgets, show, teach card, mission card | `src/modules/tour/lang/` |
| Voices (Arabic, French) | ranking `src/engine/feedback/voiceRank.ts`, `rankedVoices` / `voiceFor` / `speakIn` in `src/engine/feedback/speech.ts`, `useVoice` (recording first, then device voice) |
| Parent's recorded clips | table `voiceClips` (db v3), playback `src/engine/feedback/clips.ts`, keys `clipKeys.ts`, mic `recorder.ts`, studio `src/ui/voices/` (route `/parent/voices`), strings `src/strings/voices.ts`, audit `scripts/audit-voices.ts`; guide: "How it is spoken" in `docs/LANGUAGES.md` |
| Writing a letter with a finger | judge `src/engine/write/`, canvas `src/ui/write/`, strokes `src/content/arabic/strokes.gen.ts`, guide `docs/ARABIC_WRITING.md` |
| Strings | `src/strings/lang.ts`, `src/strings/write.ts` |
| Audit | `scripts/audit-lang.ts` (+ `-seed`, `-question`), `scripts/audit-write.ts` |

Things to know before touching them:

- **Lessons are hands-on, not multiple choice.** The owner's verdict on the first version
  was "boring multiple choice"; 57 % of its questions were "tap one of four cards". Now the
  hands-on tasks carry every lesson — a **chat** (a family member "sends" a line, the child
  builds the reply from a word bank; several replies can be right), **dictation** (hear a
  phrase, build it from tiles), build the sentence, **give it to Pogo** (he asks for a
  thing, the child drags its picture to him), **catch the word** (tap the word you hear
  in a sentence), a **memory** game, spelling from letter tiles, tracing a letter, matching
  pairs — and "tap one card" (hear → meaning, meaning → phrase, read, letter ↔ sound) is
  the small rest, mostly a word's first meeting. `scripts/audit-lang.ts` fails when
  "tap one card" goes above 30 % of all planned questions (it is 23 %). The mix per lesson
  kind (`words`, `talk`, `letters`, `review`) is `WEIGHTS` and `CAPS` in
  `src/engine/lang/planner.ts`; the hands-on builders are in `playTasks.ts`, the two
  verdicts that are more than a string compare (chat, memory) in `verdicts.ts`.
- **A new exercise kind** = a payload in `types.ts`, a builder in `playTasks.ts`, a line in
  the planner (`WEIGHTS`, `lessonTasks`, `PHRASE_TASKS`), a widget in
  `src/modules/tour/lang/` wired in `LangExercise.tsx`, a check in
  `scripts/audit-lang-question.ts` and a solver in `scripts/lesson-bot.mjs`.
- **The other options of a question are other phrases the child has met.** `like` on a
  phrase and `alsoOk` on a scene keep out anything that could also be right; the audit
  checks every planned question for it. The audit cannot judge the language itself.
- **The voice is the device's own** (Web Speech, on-device). Arabic voices read Standard
  Arabic, so each phrase may carry a `say` spelled as the dialect sounds. A device with
  no voice for the language shows the words to read out loud instead — nothing breaks.
- **Every unit ends with a real-life mission** (shown on the lesson-complete screen):
  one thing to say to a real person today. Nothing is tracked.
- The course's world id is `yalla`, not `arabic`: the classic Letter Garden world owns
  `arabic` and saves refer to it.

## Shows: how a lesson opens

A lesson that brings something new opens with a **show**: a little theatre where Pogo tells a
short story beat by beat and the child takes part. (The old openings were a title over a
picture; they were tapped away at once and could not be found again.) Code: `src/modules/tour/show/`.

| What | Where |
|---|---|
| Contract (`ShowBeat`, `ShowStageProps`, `OpeningProps`) | `show/types.ts` |
| The player: curtain, narrator, film strip, ask pill, NEXT; its rhythm | `show/ShowPlayer.tsx`, `show/useShowRun.ts`, `show/speakLine.ts` |
| Which lesson has which show | `show/showList.ts` (`openingOf`, `hasShow`, `showStages`, `showFor`) |
| Playing a lesson's show, over the lesson or the path; the film ticket | `show/openings.tsx` (`<StageShow>`, `<ShowOverlay>`), `show/FilmTicket.tsx` |
| "Pogo's films" | `show/FilmShelf.tsx` |
| Memory | `src/state/shows.ts` |
| The stages | `<course>/<Course>Meet.tsx`, `lesson/MeetIntro.tsx` (countries), `print/shows/` |
| Beats as data | words: `tell` in `src/strings/<course>.ts`; stage directions: `src/content/<course>/intros.ts`; joined by `beatsOf` (`src/content/showBeats.ts`) |

Rules of the player:

- **It cannot be tapped away.** NEXT fills while the line is told (voice, or timing without one)
  and opens after it. A beat with an `ask` waits until the stage calls `onDid`; Pogo beckons after
  8 s and NEXT opens anyway after 25 s, so nobody is stuck. On a first showing the only way out is a
  three-second press on "Hold to skip". A film seen to the end has NEXT ready and a plain Skip, and
  so has every film when the parent allows it (`showsMaySkip`).
- **It is never lost.** The film button in the lesson's top bar plays it over the lesson (the
  question keeps what he built); the "Almost" sheet offers it, or the nearest earlier one of the
  unit; the lesson card on the path has "Watch the show"; "Pogo's films" in the path's top bar has
  all of them. Lessons with a film not yet watched to the end wear a small film badge.
- **It is remembered**: `shows[stageId]` is `"seen"` or `"skipped"` ("seen" never goes back), in the
  settings row like the tour state. A skipped show plays again as a first showing when the lesson
  starts afresh. The first full showing pays a ticket of +5 Star Dust, once. Parent Section →
  "Lesson shows" counts them, plays a course's shows again and holds the skip switch.

Writing one: 3–6 beats, one idea each, ≤ 14 simple words per line and ≤ 7 per ask, at least one ask
where he acts, a surprise near the end, and nothing false. The picture must change with every line. The
stage box is a CSS size container: size everything in `cqw` / `cqh`. `useShowTold()` says when Pogo
has finished his line (let the stage speak only then). With `still` (reduced motion) show the end state.
Board games share `show/useBoardShow.ts`. In DEV, `window.dispatchEvent(new Event("show-end"))` ends the
show, then its ticket (the lesson bot does).

## Pogo, the lesson's rhythm and the finish

Shared by every course — a new course gets all of it for free.

- **Pogo is drawn in code** (`src/ui/tour/`): `pogoPoses.ts` lists the moods as data
  (eyes, mouth, brows, antenna, props, what the right mitten does), `PogoArt.tsx` /
  `PogoFace.tsx` / `PogoProps.tsx` draw them, `pogo.css` / `pogo-moods.css` /
  `pogo-arc.css` / `pogo-live.css` move them. A new mood is one `POSES` entry plus its CSS
  block (a static pose plus motion; `.pogo-still` and reduced motion keep the pose).
  Moods: idle, happy, cheer, think, wave, talk, wow, sleep, sad, dizzy, zoom, splat,
  starry; the miss arc oops, worried, focus, determined, relieved, proud, whoa; and
  giggle, beckon, twirl, flip, and the ones for missing Sam: hopeful, teary, crying, longing
  (see `docs/NOTIFICATIONS.md`; `/#/tour/lab/notify` shows the notification pictures). Every mood is in the dev gallery `/#/tour/lab/pogo`
  (three sizes, plus buttons that play the whole miss arc).
- **A mistake registers — then gets fixed.** The owner asked that a miss make Pogo show
  feelings so the child senses "I need to fix this and concentrate", without any
  punishment (`usePogoReaction` in `TourLesson.tsx`, beats in ms from the sheet opening):
  1. *oops* (0–0.6 s): a startled jolt, mittens to his cheeks, bulb flickers, "uh-oh".
  2. *sad* (0.6–1.8 s): droop and one tear. A **second miss in the same slot** is *worried*
     instead (bitten lip, sweat drop, small tremble, soft "aww"). Rapid guessing
     (`sheet.slowDown`) is *whoa* instead, held: a raised palm and a slow head shake.
  3. *focus* (from 1.8 s while the amber sheet is open): brows level, eyes narrowed and
     looking down, a finger pointing down at the worked answer, the bulb pulsing like a
     lighthouse, a firm "hm!". His bubble says a short focus line (`TOUR.lesson.focusLines`).
  4. *determined* for the whole retry (`session.attemptMissed`, so it survives a reload):
     leaning in, tongue tip out, "effort" strokes, slow blink — the prompt still shows.
  5. The first right answer after a miss in that slot: *relieved* ("phew", wipes his brow,
     the sweat drop flies off) for 1 s, then *proud* (chest out, thumbs up) — worth more
     than an ordinary hop. A choices question that must be proven twice counts its
     "one more to be sure" sheet as the fix; Pogo stays determined for the proof.
  Pogo's acting never depends on WHAT was answered, only on the verdict the store gave.
- **Pogo plays along while the child works** (`lesson/usePogoLive.ts`, used by
  `QuestionView`): his pupils and head follow the child's finger (one passive pointer
  listener writing CSS variables on `.tl-ask` — no React render per move; off under
  reduced motion); he perks up when the answer is ready (only `value !== null`, never
  the value); after ~10 s without a touch he fidgets, after ~20 s he waves down at the
  puzzle — any touch ends it, nothing is shown to the child. Tapping him (`PogoTap` +
  `usePogoPoke`) makes him giggle, hop, turn round or squish, with a rate-limited voice;
  taps are ignored while a sheet is up. Combo milestones escalate: 3 cheer, 5 twirl,
  8 flip. A tiny Pogo head (`PogoHead.tsx`) rides the progress bar and hops each step.
- **Bigger Pogo.** The lesson Pogo is drawn at 120 px on a tall phone (184 on a portrait
  tablet, 96 on a landscape phone — `useLessonPogoSize`), but `.tl-ask` pulls his art's
  empty edges into the gutters, so the layout box grows far less than the drawing.
  On the path he is 104 px, can be tapped, and hops over from the lesson he stood at
  before (`path/PogoGuide.tsx`); on the home card he is 124 / 172 px and can be tapped.
- **Pogo has a voice** (`src/engine/feedback/pogoVoice.ts`, synthesized like every other
  sound): a chirp on a right answer, "uh-oh" / "hm!" / "phew" around a miss, a giggle when
  tapped, a cheer at the end, and the slapstick sounds of the entrance. `lessonSound.ts`
  is the one place that decides which sound plays when.
- **The solved puzzle stays solved under the feedback sheet.** Puzzles that submit
  themselves (missions, pairs, code runs) report from a timer; `useLessonFlow.submit`
  commits the store change and the sheet in one synchronous render (`flushSync`) so the
  widget is never rebuilt from scratch — which used to look like the puzzle had restarted.
- **The last right answer has no sheet.** The solved puzzle holds for a beat
  (`flow.finale`), then the screen is cleared for Pogo's entrance
  (`lesson/FinishEntrance.tsx`, scripts in `lesson/finishActs.ts`, motion in
  `lesson/finish.css`): he hits the glass and slides down, or drops in and bounces, or
  peeks up from the bottom edge — picked from the session seed, skipped by a tap and by
  reduced motion. Only then do the results and the fanfare arrive (`LessonComplete.tsx`).
  A Perfect Run gets the star-struck Pogo.
- **The lesson screen can never scroll** (`overflow: clip` on its root, the document
  locked while it shows), so the top bar cannot slide out of view. `bun run bot` checks
  the bar after every answer.

## Each course looks and sounds like itself

- **Path scenery**: `src/modules/tour/path/scenery/scenes/` has one scene per course (sky,
  parallax land strips, slow movers, a landmark per unit), listed in its `index.ts`. A course
  without a scene gets World Tour's.
- **Pogo's outfit**: `<PogoWardrobe course={id}>` (home card, path and lesson) dresses every
  Pogo inside it. Extra moods: dig, sneak, hero.
- **Lesson effects**: backdrop, answer burst and star landings are themed in
  `lesson/fxThemes.ts`. `lesson/landscape.css` is the one layout for a phone held sideways
  (Pogo and CHECK left, puzzle right); a widget should not write its own.
- **Sounds**: every sound can be played in
  `/#/tour/lab/sound`.
- **Development is silent** (`src/engine/feedback/devQuiet.ts`): no music, effects or voice on
  a dev server unless the address has `?sound=1` before the `#`.
- **Reduced motion**: `src/index.css` sets `animation: none`, so an element's resting style must
  be its final state; never rely on an animation's last frame.

## Extending it

- **More geography**: append a unit to `SEEDS` in `tour/units.ts` (12 country codes).
- **More checkers**: append a unit to `SEEDS` in `checkers/units.ts`; a new puzzle idea is a
  `CheckersTask` + a recipe in `engine/checkers/` + rules in `scripts/audit-checkers-payload.ts`
  + a solver in `scripts/lesson-bot.mjs` if it is a new payload kind. Natural next steps: an
  8 × 8 board on tablets, games against Pogo.
- **More chess**: append a unit to `SEEDS` in `chess/units.ts`; new puzzle ideas are a
  `ChessTask` + a generator in `engine/chess/` + audit rules. Natural next steps: a
  full 8×8 board on tablets, mini-games against Pogo, forks and pins.
- **A new course**: almost always a kit course — copy `src/content/_template/course.ts`
  and add the export to `COURSES` (`docs/COURSE_KIT.md`). Only a new interactive toy
  needs its own planner (one entry in `src/engine/courses/planners.ts`) and widgets. The
  path, lesson player, chests, home shelf and parent controls follow from `COURSES`.
- Never reorder or rename existing units or lessons — stage ids are saved.

Dev-only test benches (`bun run dev`): `/#/tour/lab/pogo` (every mood, the three
entrances, Pogo's voice), `/#/tour/lab/exercises`,
`/#/tour/lab/kit`, `/#/tour/lab/lang` (any lesson of a language course, question by
question: `?course=arabic&lesson=3&seed=2`), `/#/tour/lab/chess`, `/#/tour/lab/code`, `/#/tour/lab/tick`,
`/#/tour/lab/icons`.

## Rolling it back

Lock or hide a course (e.g. "World Tour") in the Parent Section — its home tile disappears
and nothing else changes. Course state has its own reset buttons there.

Flags: [flag-icons](https://github.com/lipis/flag-icons) by Lipis (MIT) - copies in `src/assets/flags/` via `bun scripts/copy-flags.ts`.
