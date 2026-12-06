// What a solution costs: par is the scramble length less two, and the checker pays
// 200 points for solving plus 800 x min(1, par / moves)^2 for how short the answer is.
// Kept separate from the search so the budget policy and the scoring agree by construction.

export const SOLVED_POINTS = 200;
export const LENGTH_POINTS = 800;

/** Points the checker would give a solution of `moves` moves against `par`, or 0 if it does not solve. */
export function pointsFor(solutionLength, par) {
  if (!solutionLength) return 0;
  const share = Math.min(1, par / solutionLength);
  return SOLVED_POINTS + LENGTH_POINTS * share * share;
}

/**
 * Does a shorter answer still pay enough to be worth the nodes it costs?
 * The curve is steep below par and flat above it: going from 22 to 21 moves is worth
 * far more points than 20 to 19 once both are over par, so the search should spend its
 * budget where the marginal points are highest. `par` is unknown at run time (only the
 * checker holds it), so this uses the tightest bound the rules give us: a scramble of
 * 16 to 18 moves means par is 14 to 16, and anything at or under 14 is already maximal.
 */
export function lengthStillWorthSearching(currentLength, parFloor = 14) {
  return currentLength > parFloor;
}
