import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.ts';
import { initTables, solve } from './solver.ts';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initTables();

// Peephole reduction of adjacent moves on the same face.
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

const PER_CUBE_NODES = 150_000_000;

for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const { moves } = solve(cube, { maxLength: 22, nodeBudget: PER_CUBE_NODES, first: false });
  let sol = moves ?? [];
  const cand = simplify(sol);
  const c2 = cube.clone();
  c2.apply(cand);
  if (c2.isSolved() && cand.length <= sol.length) sol = cand;
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), sol.map(moveName).join(' ') + '\n');
}
