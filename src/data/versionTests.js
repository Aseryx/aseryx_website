/**
 * Every published version of the score, v6 to v11, on the tests the corpus
 * marks in boardVersions.js do not cover. Copied from aseryx_benchmarks
 * benchmarks/docs/versions/README.md and the reports it names in
 * benchmarks/reports/runs (2026-11-09). v10 is rules v10.2. Each values array
 * follows BOARD_VERSIONS' order.
 */

/**
 * Held-out set 9: real exports picked and labelled before download, after
 * every version was frozen, scored once by each with no declarations
 * (2026-11-09-heldout9-v6-to-v11.md). met marks where a version reached the
 * mark set before scoring.
 */
export const HELDOUT9 = {
  good: 66,
  dirty: 37,
  usable: 4,
  twins: 27,
  checks: 10,
  // 160 files registered; 16 not scored: 13 under the registered rules, 2 twins whose originals were left out, 1 twin not built
  registered: 160,
  excludedByRule: 13,
  twinsWithoutOriginal: 2,
  goodAboveDirtyRange: [54.4, 65.2],
  // 0.13 (rules v13.2), scored on the same frozen copies after the set had been seen: good and dirty pairs with the
  // good file higher (aseryx_research v13-2/release.md)
  laterPairs: '77.6%',
  marks: [
    { mark: 'Known-good files at 90 or more', needed: '53 of 66', values: [0, 32, 24, 29, 29, 26], met: [false, false, false, false, false, false] },
    { mark: 'Known-dirty files under 70', needed: '30 of 37', values: [33, 24, 28, 23, 27, 31], met: [true, false, false, false, false, true] },
    {
      mark: 'Good and dirty pairs with the good file higher',
      needed: '90%',
      values: ['61.8%', '57.8%', '59.5%', '54.4%', '65.2%', '64.8%'],
      met: [false, false, false, false, false, false],
    },
    { mark: 'Clean originals at or above their copy with errors added', needed: '25 of 27', values: [25, 23, 21, 22, 26, 26], met: [true, false, false, false, true, true] },
    { mark: 'Automatic-check cases found as written', needed: '10 of 10', values: [0, 0, 0, 0, 0, 10], met: [false, false, false, false, false, true] },
  ],
  // Each mark as a share with its 95% interval, [share, low, high] in percent: 10,000 resamples of the datasets, seed 9;
  // a file a version cannot read meets no mark
  intervals: [
    { mark: 'Known-good files at 90 or more', values: [[0, 0, 0], [48.5, 36.5, 60.3], [36.4, 25.0, 47.9], [43.9, 32.2, 55.9], [43.9, 32.1, 56.1], [39.4, 27.6, 51.4]] },
    { mark: 'Known-dirty files under 70', values: [[89.2, 78.0, 97.6], [64.9, 48.6, 80.0], [75.7, 61.3, 88.9], [62.2, 46.2, 77.8], [73.0, 58.1, 86.7], [83.8, 71.1, 94.7]] },
    {
      mark: 'Good and dirty pairs with the good file higher',
      values: [[61.8, 50.0, 73.3], [57.8, 46.0, 69.4], [59.5, 47.7, 71.1], [54.4, 42.5, 66.6], [65.2, 54.6, 75.4], [64.8, 54.2, 75.1]],
    },
    {
      mark: 'Clean originals at or above their copy with errors added',
      values: [[92.6, 81.2, 100], [85.2, 70.8, 96.8], [77.8, 60.7, 92.6], [81.5, 65.4, 95.7], [96.3, 87.5, 100], [96.3, 87.5, 100]],
    },
  ],
};

/**
 * Held-out sets 10 to 12, each registered and published before download and
 * scored once by the two versions it was made for: good files ranked above
 * dirty ones (pct, base then later, in percent) and the paired difference with
 * its 95% interval (aseryx_research heldout10 to heldout12).
 */
export const HELDOUT_LATER = [
  { set: 10, good: 42, dirty: 40, base: '0.11', later: '0.12', pct: [58.3, 58.3], diff: '-0.1 [-2.6, 2.4]', note: '10 of 42 good files at 90 or more for both.' },
  { set: 11, good: 22, dirty: 20, base: '0.12', later: '0.13', pct: [36.1, 44.1], diff: '+8.0 [-4.2, 21.1]', note: 'Good files at 90 or more: 13.6% and 27.3%.' },
  { set: 12, good: 28, dirty: 46, base: '0.12', later: '0.13', pct: [55.6, 59.1], diff: '+3.5 [-2.4, 9.6]', note: 'Good files below 50: 67.9% and 21.4%; dirty files under 70: 73.9% and 43.5%.' },
  { set: 13, good: 20, dirty: 15, base: '0.13 as of 2 December', later: '0.13 as of 4 December', pct: [56.7, 57.7], diff: '+1.0 [-0.9, 4.3]', note: 'Too few files to decide; the two rule sets give almost the same readiness.' },
  { set: 14, good: 5, dirty: 8, base: '0.13 as of 2 December', later: '0.13 as of 4 December', pct: [41.3, 42.5], diff: '+1.3 [0.0, 7.1]', note: 'Too few files to decide.' },
  {
    set: 15,
    text: 'Set 15 (19 good tables, each with copies holding errors added at 5, 15 and 30%, scored by 0.11, 0.12 and 0.13): readiness follows the errors added with a rank correlation of 0.14, 0.17 and 0.33; good tables below 50: 47.4%, 47.4% and 15.8%; a copy with errors scores below its original in 74.8%, 76.7% and 80.7% of copies. Too few tables to decide (30 needed).',
  },
];

/**
 * v11's must-pass attack cases on every version: files built to break the
 * score, each written after a break was found in an earlier version. Counted
 * only where a case reads output the version reports
 * (2026-11-09-attack-cases-by-origin.md). 0.11, 0.12 and 0.13 (rules v13.2)
 * ran the same 59 cases on the same inputs on 2026-12-04, with no
 * declarations, each case reading the field the version reports
 * (2026-12-04-m10-harness-fixes.md). failedByAll is the cases all three fail.
 */
export const ATTACK_CASES = { passed: [13, 13, 18, 30, 41, 54, 54, 54], judged: [33, 34, 34, 39, 43, 59, 59, 59], failedByAll: 5 };

/**
 * 0.14's proofs on the corpus and the golden files, on circuit
 * tabular_appraisal_r9: every file proved and verified with every public
 * output equal to the engine's
 * (aseryx_benchmarks benchmarks/reports/proofs/corpus-0.14.0.json and
 * goldens-0.14.0.json).
 */
export const PROOFS = { files: 439, goldens: 16 };
