// How the one 60-second wall is split across a set's ten cubes.
//
// The rules make two things true that shape this policy:
//  1. An instance left unanswered costs the whole reward: `passed` is 1 only when every
//     instance is answered in its format, and an entry that fails it "takes no reward".
//     So the first pass must guarantee an answer for every cube before any cube gets extra.
//  2. The search is budgeted in nodes, never in milliseconds, because the set is executed
//     twice and the two executions must match byte for byte. A clock-driven cutoff answers
//     differently on a busier machine, which the rules call nondeterministic and unranked.
//
// Hence two passes: a guaranteed-answer pass at a low budget, then a refinement pass that
// spends everything left on the cubes whose answers are still long enough to be worth it.

/** Nodes for the pass that must answer every cube. Measured: comfortable at ~0.1 s/cube. */
export const ANSWER_PASS_NODES = 3_000_000;

/**
 * Total nodes the whole set may spend. Measured on this machine: ~12M nodes/cube ran the
 * ten practice cubes in 7.0 s of CPU (0.7 s for the slowest). make.fun's grader was measured
 * at about 3.4x this machine's CPU on a comparable bounty, so 15M/cube lands near 30 s of a
 * 60 s wall — inside the wall with the margin the two-execution rule wants.
 */
export const TOTAL_NODES = 120_000_000;

/**
 * Split `remaining` nodes across the cubes that are still worth shortening.
 * Even split, not greedy: every cube's marginal points are worth about the same once it is
 * over par, so starving some cubes to deepen others only raises variance.
 */
export function refineBudgets(remaining, worthRefining) {
  const indices = worthRefining.slice();
  const budgets = new Array(indices.length).fill(0);
  if (indices.length === 0 || remaining <= 0) return { indices, budgets };
  const each = Math.floor(remaining / indices.length);
  for (let i = 0; i < indices.length; i++) budgets[i] = each;
  return { indices, budgets };
}
