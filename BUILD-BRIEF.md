# BUILD BRIEF — Build the best Rubik's Cube solver (fourth pass: more score, same safe wall)

make.fun bounty: `rubiks-cube-solver-01-run-20261129`
Prize: $175 in USDC · entries close: 2026-12-02T12:00:00.000Z

## Where the entry stands right now

The repository holds a solver (`main.ts`, `cube.ts`, `solver.ts`) that answers all ten practice cubes in **20.6
seconds** and scores **705,177** of 1,000,000 on the practice set (the house baseline scores 564,967). The answers are
16 to 20 moves long:

```
i001: 16   i002: 17   i003: 16   i004: 20   i005: 19
i006: 20   i007: 20   i008: 19   i009: 20   i010: 20
```

The previous pass had 756,520 points but needed 51 seconds, which is too close to the grader's 60-second wall (the
grader runs on one CPU in a container, slower than this machine; a run past the wall is timed out and scores
**nothing at all**). The current pass gave up 51,000 points to buy a safe margin. **Your job is to get those points
back without losing the margin.**

## The target

- **Score: higher than 705,177** — aim for 730,000 or more. 16-move answers are worth 812,500 each, 17-move 822,837,
  19-move 698,615, 20-move 592,000, so a single cube shortened by one or two moves is worth tens of thousands of
  points. The two cubes still at 20 moves (i004, i007) and the three at 19-20 are where the points are.
- **Time: at most 35 seconds on this machine for the ten practice cubes.** That leaves a factor of 1.7 under the
  grader's 60-second wall, which runs on one CPU and can be slower than this machine. Not one second more.
- **Never read the clock.** The budget is a count of nodes, never a duration: the grader runs the program twice and
  the two runs must write the same bytes.

Only ship a version that is **both** faster than 35 seconds **and** scores higher than 705,177 on the practice set.
If you cannot get there, leave the repository exactly as it is and say so.

## How to spend the budget (this is where the points are)

- The node budget is per cube today. The grader gives **one wall budget of 60 seconds for the whole set** and one
  CPU, so the budget has to be shared across the ten cubes: give each cube a share of a whole-set node budget, with
  a small reserve, and do not let the first cubes eat the time the last cubes need.
- The biggest lever is usually **which cube gets how many nodes**: the cubes that answer in 16-17 moves early should
  be given less (they are already short), and the ones that end at 19-20 moves should get the lion's share.
- The second lever is the **second search direction** (the inverse search that tries the opposite direction and
  keeps the shorter answer). It costs a lot of nodes; it pays off only on the cubes where the first answer is long.
  Make that decision per cube, from the length the first search found, not unconditionally.
- The third lever is the **leaf ordering and the transposition table** (the pass before this one dropped the table
  from the root to save bytes; put it back if the byte budget allows, the budget is 1 MiB for the repository, the
  4,096-byte cap is only for the other bounties).
- A cheap **peephole pass** over the answer (merging two moves of the same face) costs nothing and sometimes shortens
  an answer by one move — keep it.

## Your feedback loop (use it, do not guess)

```
cd <this repository>
rm -rf /tmp/rb_out /tmp/rb_scores && mkdir -p /tmp/rb_out /tmp/rb_scores
time MAKEFUN_INPUT_DIR=../rubiks-cube-solver-01-run-20261129-kit/practice/input \
     MAKEFUN_OUTPUT_DIR=/tmp/rb_out node main.ts
for f in /tmp/rb_out/*/solution.txt; do echo -n "$(basename $(dirname $f)): "; wc -w < "$f"; done
cd ../rubiks-cube-solver-01-run-20261129-kit
MAKEFUN_OUTPUT_DIR=/tmp/rb_out MAKEFUN_REFERENCE_DIR=practice/reference \
  MAKEFUN_SCORES_DIR=/tmp/rb_scores node program/scorer/score.ts
cat /tmp/rb_scores/scores.json
```

The score is 1000 x the mean of the ten instances' points. **Report both the score and the time**, every time.

## How to work on it (the site reads this session, so please work in exactly this order)

Work continuously in this one session: never end a message with a plan only. Every step goes straight into the next
one, and the session ends only when the improved solver is written, tested, revised and committed.

1. In your own words first: read `main.ts` and `solver.ts`, say where the nodes go today (which cube gets which
   budget, when the inverse search runs, what the totals are), then say exactly how you will spend the whole-set
   budget to get the 19- and 20-move cubes shorter while staying under 35 seconds for the ten.
2. Then change the code yourself (your own words and your own comments), keeping the entrypoint `main.ts` at the root.
3. Check it: run the practice set and the scorer exactly as above, and print the ten lengths, the score and the time.
   If the score is not higher than 705,177, or the time is above 35 seconds, do not stop there: keep going, or
   restore the previous version.
4. Then **edit the code again in a separate step**, after you have seen the numbers: make the second change visible
   in the files (a tighter budget split, a per-cube decision, a better ordering), and re-run the practice set and
   the scorer to confirm. The files have to visibly change in this second step.
5. Keep the repository root to: `LICENSE`, `README.md`, `.makefun/owner.json`, `main.ts`, `cube.ts`, `solver.ts` (and
   any file you add). Nothing else, no scratch files (write scratch output to /tmp).
6. Finish with `git add -A && git commit -m "feat: spend the cube solver's budget better"` and state, in your last
   message, the ten solution lengths, the practice score and **the time the ten cubes took**.
