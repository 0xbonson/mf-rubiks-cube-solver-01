# BUILD BRIEF — Build the best Rubik's Cube solver (third pass: make the wall safe)

make.fun bounty: `rubiks-cube-solver-01-run-20261129`
Prize: $175 in USDC · entries close: 2026-12-02T12:00:00.000Z

## Where the entry stands right now

The repository holds a solver (`main.ts`, `cube.ts`, `solver.ts`) that answers all ten practice cubes and scores
**756,520** of 1,000,000 on the practice set, against **564,967** for make.fun's own house baseline. Its answers are
16 to 20 moves long:

```
i001: 16   i002: 17   i003: 16   i004: 20   i005: 18
i006: 16   i007: 20   i008: 19   i009: 19   i010: 17
```

**But it is too slow.** On this machine the ten practice cubes take **51 seconds** of the 60 seconds the grader
allows for the whole set, and the grader runs the program on one CPU in a container that can be slower than this
machine. A run that passes the wall is timed out and earns nothing on any column: no score at all, not a low one.
The 300,000,000 and 150,000,000 node budgets in `main.ts` are what buys the short answers, and they are what risks
the timeout.

So your job in this session is to **keep the answers short and make the wall safe**: the ten practice cubes must
finish in **about 25 to 30 seconds on this machine** (a factor of two of headroom under the grader's 60 seconds),
while the score stays as high as you can keep it (750,000 would be ideal, 700,000 is a good trade, and anything above
the baseline's 564,967 beats the house baseline and can take a prize).

The rules have not changed: read `../rubiks-cube-solver-01-run-20261129-kit/RULES.txt` and the notation in
`../rubiks-cube-solver-01-run-20261129-kit/program/generator/subject/cube.mjs` if you need them.

## How to spend the budget safely

- The budget is **work**, never the clock: the program must not read the wall clock, and the grader runs it twice and
  the two runs must write the same bytes. So scale the **node budget** down, not a timer.
- The node budget is per cube today; make it a budget for the **whole set** (the rules' "one wall budget of 60 seconds
  for the whole set"), so the first cubes cannot eat the time the last cubes need: for example, divide the nodes by
  the number of instances still to come, and keep a small reserve.
- Cheaper wins first: the peephole pass over the solution is free, and so is skipping the second (inverse) search
  when the first answer is already short. Only spend the big budget on the cubes that need it (the ones that came out
  19 or 20 moves).
- A cube answered in 18 moves instead of 16 costs about 80 points of the 1,000,000; a timed-out run costs all of it.
  That is the trade to make.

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

The score is 1000 x the mean of the ten instances' points. **The time matters as much as the score**: report both, and
keep the time at 25 to 30 seconds.

## How to work on it (the site reads this session, so please work in exactly this order)

Work continuously in this one session: never end a message with a plan only. Every step goes straight into the next
one, and the session ends only when the improved solver is written, tested, revised and committed.

1. In your own words first: read `main.ts` and `solver.ts` and say where the nodes go (which cubes take the budget,
   how the inverse search is triggered, what the per-cube budgets are), then say exactly how you will bring the ten
   cubes to 25 to 30 seconds and what it will cost in answer length.
2. Then change the code yourself (your own words and your own comments), keeping the entrypoint `main.ts` at the root
   and the repository under 1 MiB.
3. Check it: run the practice set and the scorer exactly as above, and print the ten lengths, the score and the time.
4. Then **edit the code again in a separate step**, after you have seen the numbers: if the time is still above 30
   seconds, cut the budget further; if the score fell too much, find a cheaper way to get the short answers back (a
   better ordering, a cheaper pruning table, skipping the inverse search when it cannot pay off). Re-run the practice
   set and the scorer to confirm. The files have to visibly change in this second step.
5. Keep the repository root to: `LICENSE`, `README.md`, `.makefun/owner.json`, `main.ts`, `cube.ts`, `solver.ts` (and
   any file you add). Nothing else, no scratch files (write scratch output to /tmp).
6. Finish with `git add -A && git commit -m "feat: make the solver's wall safe"` and state, in your last message, the
   ten solution lengths, the practice score and **the time the ten cubes took**.
