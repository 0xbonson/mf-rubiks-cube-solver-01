import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.ts';
import { initTables, solve } from './solver.ts';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initTables();

function simplify(moves: number[]): number[] {
  const out = moves.slice();
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i + 1 < out.length; i++) {
      if ((out[i] / 3 | 0) !== (out[i + 1] / 3 | 0)) continue;
      const a = out[i] % 3 === 0 ? 1 : out[i] % 3 === 1 ? 2 : 3;
      const b = out[i + 1] % 3 === 0 ? 1 : out[i + 1] % 3 === 1 ? 2 : 3;
      const s = (a + b) % 4;
      const face = (out[i] / 3 | 0) * 3;
      if (s === 0) {
        out.splice(i, 2);
        changed = true;
        break;
      }
      const ni = s === 1 ? face + 0 : s === 2 ? face + 1 : face + 2;
      out.splice(i, 2, ni);
      changed = true;
      break;
    }
  }
  return out;
}

function inverseCube(c: Cube): Cube {
  const inv = new Cube();
  for (let i = 0; i < 8; i++) { const p = c.cp[i]; inv.cp[p] = i; inv.co[p] = (3 - c.co[i]) % 3; }
  for (let i = 0; i < 12; i++) { const p = c.ep[i]; inv.ep[p] = i; inv.eo[p] = c.eo[i]; }
  return inv;
}
function invMove(m: number): number {
  const face = (m / 3) | 0;
  const p = m % 3;
  const np = p === 0 ? 2 : p === 2 ? 0 : 1;
  return face * 3 + np;
}
function invertSolution(moves: number[]): number[] {
  return moves.slice().reverse().map(invMove);
}

// One wall for the whole set of ten cubes (the rules allow a single 60s wall
// for all ten). The node budget is one pool, spent across the set, not per cube:
// divide it over the instances still to come and keep a small reserve for the
// last ones, so the first cubes cannot eat the time the last cubes need.
const WALL_NODE_BUDGET = 1_500_000_000;
const WALL_RESERVE = 30_000_000;
let remainingNodes = WALL_NODE_BUDGET;

const ids = readdirSync(I).sort();

for (let idx = 0; idx < ids.length; idx++) {
  const id = ids[idx];
  const left = ids.length - idx;
  const perCube = Math.max(200_000_000, Math.floor((remainingNodes - WALL_RESERVE) / left));
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);

  const r1 = solve(cube, { maxLength: 22, nodeBudget: perCube, first: false });
  remainingNodes -= r1.nodes;
  let sol = r1.moves ?? [];

  // The inverse search pays off only when the first answer came out long.
  if (sol.length >= 18 && remainingNodes > WALL_RESERVE) {
    const invBudget = Math.min(
      sol.length >= 20 ? Math.floor(remainingNodes / 2) : Math.floor(remainingNodes / 3),
      remainingNodes - WALL_RESERVE
    );
    if (invBudget >= 25_000_000) {
      const invCube = inverseCube(cube);
      const r2 = solve(invCube, { maxLength: 22, nodeBudget: invBudget, first: false });
      remainingNodes -= r2.nodes;
      if (r2.moves) {
        const candInv = invertSolution(r2.moves);
        const ctest = cube.clone();
        ctest.apply(candInv);
        if (ctest.isSolved() && candInv.length < sol.length) sol = candInv;
      }
    }
  }

  const cand = simplify(sol);
  const c2 = cube.clone();
  c2.apply(cand);
  if (c2.isSolved() && cand.length <= sol.length) sol = cand;

  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), sol.map(moveName).join(' ') + '\n');
}
