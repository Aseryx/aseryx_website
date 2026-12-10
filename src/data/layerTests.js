/**
 * Quality score 0.14 on both layers: the figures behind the layer containers on /benchmarks.
 *
 * Layer 1 (readiness, the proven score) and the CleanML rank correlation come from the public release page
 * (aseryx_research 0-14/release.md); held-out set 7's development reading from aseryx_benchmarks
 * benchmarks/reports/runs/2026-12-10-0.14-release-compare.md; the design cases from the gate in the same report.
 *
 * Layer 2 (signal, attested):
 * - DAMAGE_AGREEMENT: aseryx_research 0-14/damage-agreement.csv, the risk arm, 0.14.0 columns. For each kind of
 *   damage, the share of pairs of damaged copies of one table that a reading orders as the trained model's accuracy
 *   does; 50% is chance. Duplicated rows give label signal no pairs.
 * - POINTS_LOST: aseryx_benchmarks benchmarks/reports/runs/2026-12-08-0.14-confirmation.md, B9: mean row accuracy
 *   of language models fine-tuned on the same 29 tables, clean and damaged. Wrong labels at 30% ran on two seeds,
 *   every other set on one; there are no intervals.
 * - SEPARATION: aseryx_benchmarks benchmarks/reports/runs/2026-12-08-0.14l-2-text-codes.md, the build 0.14 ships
 *   (the release equals it on every output, release-compare above).
 */

export const RELEASE_PAGE = 'https://github.com/Aseryx/aseryx_research/blob/main/0-14/release.md';

export const LAYER1 = {
  heldout: { set9GoodAboveDirtyPct: 77.6, set7GoodAboveDirtyPct: 95.6, stabilityHeld: 225, stabilityDraws: 240 },
  attacks: { property: 70, propertyOf: 70, design: 29, designOf: 30, before: 59 },
  cleanml: { pairs: 15, counted: 10, rankCorrelation: 0.831, before: 0.806 },
};

/** Share of pairs ordered as the tree model's accuracy, risk arm, 0.14.0. */
export const DAMAGE_AGREEMENT = [
  { damage: 'Wrong labels', score: 90.2, signal: 83.5 },
  { damage: 'Conflicting labels', score: 86.6, signal: 81.5 },
  { damage: 'Blank cells', score: 75.2, signal: 69.7 },
  { damage: 'Invalid cells', score: 71.4, signal: 65.5 },
  { damage: 'Duplicated rows', score: 52.9, signal: null },
];

/** Mean row accuracy, in points, on the clean tables and on each damaged set. */
export const POINTS_LOST = [
  {
    model: '9B model',
    clean: 59.48,
    sets: [
      { damage: 'Wrong labels, 15%', accuracy: 52.58 },
      { damage: 'Wrong labels, 30%', accuracy: 47.29 },
      { damage: 'Blank cells, 30%', accuracy: 55.54 },
      { damage: 'Duplicated rows, 30%', accuracy: 56.29 },
    ],
  },
  {
    model: '1.7B model',
    clean: 53.19,
    sets: [
      { damage: 'Wrong labels, 5%', accuracy: 51.21 },
      { damage: 'Wrong labels, 30%', accuracy: 45.54 },
      { damage: 'Wrong labels, 60%', accuracy: 36.0 },
      { damage: 'Wrong labels, 80%', accuracy: 27.69 },
    ],
  },
];

export const SEPARATION = {
  planted: { flagged: 33, of: 36 },
  clean: { flagged: 0, of: 36 },
  realFiles: { flagged: 15, of: 641 },
  pairSides: { flagged: 0, of: 30 },
};

export const SIGNAL_BANDS = { strong: 960000, moderate: 860000 };
