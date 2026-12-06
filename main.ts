// The hand-in program: answer every instance of the set, in one run, inside one wall.
//
// node main.ts, Node 22, reads MAKEFUN_INPUT_DIR (default /input) and MAKEFUN_OUTPUT_DIR
// (default /output). Every instance is answered before any of them is refined, because a
// single unanswered instance costs the whole reward; the rest of the node budget then goes to
// shortening the answers that are still longer than the rules' best possible par.

import { join } from 'node:path';
import { moveName } from './vendor/cube.mjs';
import { ANSWER_PASS_NODES, TOTAL_NODES, refineBudgets } from './modules/budget.mjs';
import { listInstances, readCubeFacelets, writeSolution } from './modules/instances.mjs';
import { cubeFromFacelets, prepareTables, solveWithBudget } from './modules/solver.mjs';
import { lengthStillWorthSearching } from './modules/score.mjs';

const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function main() {
  prepareTables();

  const ids = listInstances(INPUT_DIR);
  const cubes = ids.map((id) => {
    const cube = cubeFromFacelets(readCubeFacelets(INPUT_DIR, id));
    if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
    return cube;
  });

  // Pass one: a guaranteed, deterministic answer for every instance, whatever it costs later.
  const answers = [];
  let spent = 0;
  for (const cube of cubes) {
    const { moves } = solveWithBudget(cube, ANSWER_PASS_NODES);
    answers.push(moves ?? []);
    spent += ANSWER_PASS_NODES;
  }

  // Pass two: spend what is left on the instances still worth shortening. Cube order decides
  // nothing here — each instance gets the same budget, so the result does not depend on how
  // long any individual search happened to take.
  const worthRefining = [];
  for (let i = 0; i < answers.length; i++) {
    if (lengthStillWorthSearching(answers[i].length || 22)) worthRefining.push(i);
  }
  const remaining = Math.max(0, TOTAL_NODES - spent);
  const { indices, budgets } = refineBudgets(remaining, worthRefining);
  for (let k = 0; k < indices.length; k++) {
    const i = indices[k];
    const { moves } = solveWithBudget(cubes[i], budgets[k]);
    if (moves && (answers[i].length === 0 || moves.length < answers[i].length)) {
      answers[i] = moves;
    }
  }

  for (let i = 0; i < ids.length; i++) {
    writeSolution(OUTPUT_DIR, ids[i], answers[i].map(moveName));
  }
}

main();
