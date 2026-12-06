// Reading a set and writing answers, kept apart from the solving so main.ts is only wiring.
// The format is the rules': a set holds instances i001..i010, each /input/<id>/cube.txt is the
// 54-letter facelet string, and the answer is /output/<id>/solution.txt, moves separated by
// white space, at most 1,024 bytes.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** Every instance id in a set, sorted, so two runs answer in the same order. */
export function listInstances(inputDir) {
  return readdirSync(inputDir)
    .filter((name) => /^i\d{3}$/.test(name))
    .sort();
}

/** The facelet string of one instance. */
export function readCubeFacelets(inputDir, id) {
  return readFileSync(join(inputDir, id, 'cube.txt'), 'utf8').trim();
}

/** Write one answer as the checker reads it. An empty move list is still a valid, if worthless, answer. */
export function writeSolution(outputDir, id, moveNames) {
  mkdirSync(join(outputDir, id), { recursive: true });
  const text = moveNames.join(' ');
  writeFileSync(join(outputDir, id, 'solution.txt'), text.length ? text + '\n' : '\n');
}

/**
 * The wall check. A set is executed twice and the two runs must agree byte for byte, so
 * nothing here may depend on how fast the machine was: this only reports, it never trims work.
 */
export function elapsedMs(startedAt) {
  return performance.now() - startedAt;
}
