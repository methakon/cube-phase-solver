// The solver proper: give it a cube and a node budget, get back the shortest move list it found.
//
// Two rules drive the design, and both are the platform's, not a preference:
//  - Budget by NODES, never by the clock. Every set runs twice and must agree byte for byte,
//    so a search cut off by a timer would answer differently on a busier machine and be
//    unranked. `nodes` is a deterministic quantity: the same cube and the same budget always
//    explore the same tree in the same order.
//  - Never return nothing. An instance with no answer costs the entry its `passed` flag, and
//    an entry that fails `passed` takes no reward at all. The caller therefore gets a
//    guaranteed answer from a low-budget pass before any refinement begins.

import { Cube } from '../vendor/cube.mjs';
import { initTables, solve } from '../vendor/twophase.mjs';

let tablesReady = false;

/** Build the move tables once for the whole set; they cost a couple of seconds. */
export function prepareTables() {
  if (!tablesReady) {
    initTables();
    tablesReady = true;
  }
}

/** The cube of a facelet string, or null when the string names no cube. */
export function cubeFromFacelets(facelets) {
  return Cube.fromFacelets(facelets);
}

/**
 * The shortest solution this budget can find. Returns { moves, nodes }: `moves` is an array of
 * move indices and is null only when nothing within maxLength solves the cube, which the
 * answers the assignment draws never happens for — every cube is a 16-18 move scramble, so 22
 * always contains it.
 */
export function solveWithBudget(cube, nodes) {
  return solve(cube, { maxLength: 22, nodes, first: false });
}
