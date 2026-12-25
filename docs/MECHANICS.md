# Mechanic courses — Fossil Hunters and Spy School

Two courses for an 8-year-old made of hands-on puzzles. A **mechanic** is one puzzle type
built as a vertical slice; the shared planner, lesson player, audit, bot and lab find it
through the registries, so slices never touch each other.

| Slice file | What |
|---|---|
| `src/engine/mech/<id>/` | `index.ts` exports the `Mechanic` (build + check), helpers next to it. Pure, seeded |
| `src/modules/tour/mech/<id>/` | `<Id>.tsx` exports `<Id>Exercise`, `<Id>Teach`, `<Id>Demo`; its own CSS file |
| `src/strings/mech/<id>.ts` | every player-facing word |
| `scripts/bot/<id>.mjs` | `solve(q, payload, { page, tid, tap, sleep })` through the real UI |

Contracts: `src/engine/mech/types.ts`, `src/modules/tour/mech/contract.ts`. Curricula:
`src/content/{fossil,spy}/units.ts`. Dinosaur art and facts: `src/ui/dino/`. Sounds:
`src/engine/feedback/{fossilSfx,spySfx}.ts` (extra ones: `glide`/`swish` from `tourSfx`, `tone` from `audio`).

## Rules for a mechanic

- **Levels 1–4** grow in ideas and size; `difficulty` fine-tunes inside a level, `easier` = gentlest.
  At least 24 different puzzles per level; exactly one accepted answer; no guessing needed: the
  payload shows everything required to work it out. `check` re-solves it from the payload alone.
- **The widget never judges** and never reveals that a partial try is right or not before the
  attempt is over. It serialises with a helper from the engine folder. A self-submitting puzzle
  reports the canonical answer, or `miss:<what was done>`.
- Constructed answers, not "tap one of four". Few possible answers → `guessable: true`.
- A miss is "Almost". Never "wrong" / "fail", no timers, no lives, nothing scary.
- No emoji. Drawn SVG, `<Icon name>`, or words. `--cyan` / `--t-go` only for interactives and rewards.
- Fits without scrolling at 360×640 up to a portrait tablet and a landscape phone (844×390); the puzzle gets about
  330 px of height at 360×640. Touch targets ≥ 48 px. No sideways overflow.
- Pointer drags use pointer events + `touch-action: none`, and always have a tap-tap alternative.
- Motion: springy, short, only `transform`/`opacity` in loops; honour `prefers-reduced-motion`
  (`reducedMotion()` in `exercises/shared.ts`). Every action has a sound and a visible answer.
- Text a 7-year-old reads: prompt ≤ 9 words, hint ≤ 14 words. Every control has an accessible name.
- Classes start with the mechanic id (`.tour .fossil-find-…`). Files ≤ 500 lines, complexity ≤ 25.

## Verify one mechanic

`bun scripts/audit-mech.ts <id>` · `bunx tsc --noEmit` · `bunx eslint <your files>` ·
`bunx vite --port <port> --strictPort &` then
`node scripts/mech-shot.mjs --id <id> --port <port> --out <dir> --sizes 360x640,390x844,820x1180,844x390`
and look at the screenshots. By hand: `/#/tour/lab/mech?id=<id>&level=2&seed=3`.
