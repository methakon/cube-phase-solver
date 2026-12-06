# Rubik's Cube solver — make.fun, 6 December 2026

A two-phase solver for the competition `rubiks-cube-solver-01-run-20261206`.

`node main.ts` answers every instance of a set: it reads `/input/<id>/cube.txt`
(`MAKEFUN_INPUT_DIR` outside the grader) and writes `/output/<id>/solution.txt`
(`MAKEFUN_OUTPUT_DIR`), moves in the half-turn metric.

## How the one wall is spent

Two passes, both budgeted in **search nodes**, never in milliseconds. A set is executed
twice and the two runs must agree byte for byte, so a clock-driven cutoff would answer
differently on a busier machine and be unranked. A node budget explores the same tree in
the same order every time.

1. **Answer pass** — every instance is solved at a low budget first. One unanswered
   instance costs the entry its `passed` flag, and an entry that fails `passed` takes no
   reward, whatever its score.
2. **Refine pass** — whatever nodes remain are split evenly across the instances still
   worth shortening. The scoring curve is steep below par and flat above it, so the split
   is even rather than greedy: starving one cube to deepen another only raises variance.

## Layout

    main.ts                  the hand-in program: two passes, then writes the answers
    modules/budget.mjs       how the node wall is split across a set
    modules/solver.mjs       cube parsing and the node-budgeted search
    modules/score.mjs        the checker's points formula and the par floor
    modules/instances.mjs    reading a set, writing answers
    vendor/                  upstream two-phase search and cube model, unchanged (MIT, NOTICE)

`vendor/cube.mjs` and `vendor/twophase.mjs` are make.fun's copy of cubejs 1.3.2's models,
the baseline the competition ships. They are vendored unmodified, with the upstream
`NOTICE` and licence beside them; everything in `modules/` and `main.ts` is this entry's.

## Measured on the practice set

    this entry     649,939   passed 1   answered 10/10
    house baseline 585,405   passed 1   answered 10/10

A reward needs a score strictly above the house baseline's on the scored set, so the margin
that matters is the one above it, not the one above zero.
