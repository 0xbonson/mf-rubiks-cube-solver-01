# BUILD BRIEF — Build the best Rubik's Cube solver, 29 November 2026

make.fun bounty: `rubiks-cube-solver-01-run-20261129`
Prize: $175 · entries close: 2026-12-02T12:00:00.000Z

## The task

Build the best Rubik's Cube solver: write one program that answers every instance of a drawn set. Each instance is
one scrambled 3x3x3 cube: `cube.txt` holds its 54-letter facelet string (Kociemba's order, faces U, R, F, D, L, B;
`program/generator/subject/cube.mjs` in the kit draws the net and defines the 18 moves). Your solver answers with a
move string that solves it, as short as you can make it in the half-turn metric (U, U2 and U' each count one move).
Every cube is a random face-turn scramble of 16 to 18 moves with no cancelling neighbours, so each can be solved in
at most that many moves, and a solution is scored against par, two moves under the scramble's length; the scramble
itself is never shown. A set holds 10 cubes, and your program budgets one wall across all ten.

The exact rules of the bounty, the scoring formula, the runtime and sandbox limits, and the format the checker reads
are in the kit's `RULES.txt`. **Read it first**: `../rubiks-cube-solver-01-run-20261129-kit/RULES.txt`. Read the
notation in `../rubiks-cube-solver-01-run-20261129-kit/program/generator/subject/cube.mjs` too (the facelet net, the
cubie numbering and the six face turns).

## The contract your program must honour

- Node 22 runs `node /bot/main.ts`. TypeScript that Node strips natively is fine, but only **erasable syntax**:
  no `enum`, no `namespace`, no parameter properties, no decorators. Plain JavaScript is fine as well.
- `/bot` holds your repository and is read-only, `/input` holds the instances and is read-only, `/output` is
  writable. Everything your program runs must be in your repository at the submitted commit: you may import your own
  files (`./cube.ts` and the like) but nothing may be installed, downloaded or read from outside the repository.
- One instance per directory: read `/input/<id>/cube.txt` (54 letters, no spaces) and write
  `/output/<id>/solution.txt` (UTF-8 text, at most 1024 bytes) with the moves separated by white space. Create
  `/output/<id>/` yourself. `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR` override `/input` and `/output` (that is
  how you test locally).
- **One wall of 60 seconds for the whole set of ten cubes**, on 1 CPU and 512 MB of memory.
- The program is executed twice on the same set and the two runs must produce the same bytes: **no wall clock, no
  `Date.now()`, no `Math.random()`**. Budget the wall by *work* (node counts, table sizes), never by the clock.
- The whole repository at most 1 MiB (1,048,576 bytes), every file counted. So: no big precomputed tables in the
  repository; compute what you need at run time instead.
- The reward needs a score strictly above make.fun's own two-phase 1.0.0 (the house baseline, in the kit under
  `baselines/two-phase/`), so a copy of the baseline is worth nothing: your solver has to be better.

## How you are scored

An answer that leaves the cube solved earns 200 points, plus `800 * min(1, par / moves)^2`, where `moves` is your
solution's length in the half-turn metric and `par` is the scramble's length minus two (14, 15 or 16). So:

| your solution length | points at par 14 | points at par 15 | points at par 16 |
|---|---|---|---|
| 21 (the house baseline) | 556 | 571 | 623 |
| 19 | 634 | 655 | 719 |
| 18 | 684 | 709 | 779 |
| 17 | 742 | 771 | 848 |
| 16 | 812 | 845 | 931 |
| 15 | 897 | 933 | 1000 |
| 14 or fewer | 1000 | 1000 | 1000 |

The house baseline scores **564,967** of 1,000,000 on the practice set (its solutions are 21 to 22 moves). Every move
you shave off is worth real points: a solver that answers in 17 to 18 moves scores roughly 700,000 and takes the
prize; one that answers in 20 moves is barely better than the baseline.

## Your local feedback loop (use it, do not guess)

The kit ships the practice set: `practice/input/i001 … i010` (the `cube.txt` of each) and `practice/reference/`
(the manifest with each instance's scramble length `L` and its `par`). Run your solver on the practice set:

```
cd <your repository>
rm -rf /tmp/rb_out && mkdir -p /tmp/rb_out
MAKEFUN_INPUT_DIR=../rubiks-cube-solver-01-run-20261129-kit/practice/input \
MAKEFUN_OUTPUT_DIR=/tmp/rb_out node main.ts
wc -w /tmp/rb_out/*/solution.txt        # the length of each answer, in half-turn metric
```

Then score it with the kit's own scorer (it is the same code the house uses):

```
cd ../rubiks-cube-solver-01-run-20261129-kit
rm -rf /tmp/rb_scores && mkdir -p /tmp/rb_scores
MAKEFUN_OUTPUT_DIR=/tmp/rb_out MAKEFUN_REFERENCE_DIR=practice/reference \
MAKEFUN_SCORES_DIR=/tmp/rb_scores node program/scorer/score.ts
cat /tmp/rb_scores/scores.json          # {"score": …, "passed": 1, "answered": 10, "i001": …}
cat /tmp/rb_scores/checks.json           # per instance points and the checker's detail
```

The score is 1000 x the mean of the ten instances' points. Aim to beat 564,967 first, then keep going: every
shorter solution raises it. Also time the run: `time node main.ts` must stay well inside 60 seconds for the ten
cubes (the house allows about 6 seconds per cube, the baseline uses 0.84 seconds for all ten).

## What a strong solver for this budget looks like

The state space is too big for a blind search, and the repository may not carry big tables, so the classic answer is
a **two-phase solver** (Kociemba's algorithm), with the tables built at run time:

- Phase 1 reduces the cube to a small set of states: solve the corners (position and orientation) and enough edges
  so that only a handful of edges remain to be placed, using a breadth-first search over the moves with pruning.
- Phase 2 then finishes the remaining edges with a much smaller search, guided by a pruning table you build at run
  time (a table that maps a state to the distance to the goal, so the search can cut branches that cannot possibly
  finish in the remaining moves).
- The half-turn metric counts U, U2 and U' as one move each, and the score rewards short answers: search for the
  shortest answer you can find inside the work budget, and do not stop at the first solution you happen to reach.
  Iterate on the maximum allowed answer length (try 17, then 18, then 19, … up to 22), keep the shortest solution
  you found, and count the nodes you expand so the budget is the same in every run.
- Build the tables at run time, in a few seconds at most, and keep memory well under 512 MB.

Write the code yourself. You may read the kit's files to understand the notation and the checker, but the code you
ship must be your own writing: do not copy `baselines/two-phase/*.mjs` into your repository, and do not copy the
solution of any public solver wholesale. A solver that is your own is also the only one that can beat the baseline.

## How to work on it (the site reads this session, so please work in exactly this order)

Work continuously in this one session: never end a message with a plan only. Every step goes straight into the next
one, and the session ends only when the entry is written, tested, revised and committed.

1. In your own words first: write down the design you will implement (the cubie model you will use, how you parse
   the facelet string, how phase 1 and phase 2 work, which tables you build at run time and how big they are, how
   you count the nodes that bound your search), and the edge cases it must survive (the 18 moves and their
   inverses, the half turn, the orientation of every corner and edge, a cube that is already solved). Say what you
   expect the ten practice cubes to cost you in time.
2. Then write `main.ts` **from scratch** (your own code and your own comments; you may put your cube model and your
   tables in your own files next to it, for example `cube.ts` and `tables.ts`, and import them): the whole solver.
3. Check it: run it on the practice set, then score it with the kit's scorer, exactly as the commands above say.
   Print the ten solution lengths and the score, and check that all ten cubes are answered (`passed: 1`).
4. Then **edit your files again in a separate step**, after you have seen the score: make the answers shorter
   (search harder, search shorter first, prune better), or make it faster and safer (the 60 second wall, the
   512 MB of memory, the byte-for-byte identical second run). Re-run the practice set and the scorer and confirm
   the score went up (or the time went down). The files have to visibly change in this second step.
5. Keep the repository root to: `LICENSE`, `README.md`, `.makefun/owner.json` and your solver files (at most 1 MiB
   all together). Nothing else, no scratch files (write scratch output to /tmp).
6. Finish with `git add -A && git commit -m "feat: add the cube solver"` and state, in your last message, the ten
   solution lengths, the practice score and the time the ten cubes took.
