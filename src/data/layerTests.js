/**
 * Quality score 0.14 on both layers: the figures behind the layer containers on /benchmarks.
 *
 * Layer 1 (readiness, the proven score) and the CleanML rank correlation come from the public release page
 * (aseryx_research 0-14/release.md); held-out set 7's development reading from aseryx_benchmarks
 * benchmarks/reports/runs/2026-12-10-0.14-release-compare.md; the design cases from the gate in the same report.
 */

export const RELEASE_PAGE = 'https://github.com/Aseryx/aseryx_research/blob/main/0-14/release.md';

export const LAYER1 = {
  heldout: { set9GoodAboveDirtyPct: 77.6, set7GoodAboveDirtyPct: 95.6, stabilityHeld: 225, stabilityDraws: 240 },
  attacks: { property: 70, propertyOf: 70, design: 29, designOf: 30, before: 59 },
  cleanml: { pairs: 15, counted: 10, rankCorrelation: 0.831, before: 0.806 },
};
