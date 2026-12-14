/**
 * Appraisal 0.14 on both layers: the figures behind the layer containers on /benchmarks.
 *
 * Layer 1 (readiness, the proven score) and the CleanML rank correlation come from the public release page
 * (aseryx_research 0-14/release.md); held-out set 7's development reading from aseryx_benchmarks
 * benchmarks/reports/runs/2026-12-10-0.14-release-compare.md; the design cases from the gate in the same report.
 *
 * Layer 2 (signal, attested):
 * - DAMAGE_AGREEMENT: aseryx_research 0-14/damage-agreement.csv, the risk arm, 0.14.0 columns. For each kind of
 *   damage, the share of pairs of damaged copies of one table that a reading orders as the trained model's accuracy
 *   does; 50% is chance. Duplicated rows give label signal no pairs.
 * - TRAINING_SETS and RANK_AGREEMENT: aseryx_benchmarks benchmarks/reports/runs/2026-12-08-0.14-confirmation.md,
 *   B9: language models fine-tuned on the same 29 tables, clean and damaged, and the same sets appraised by 0.14.
 *   The clean sets and wrong labels at 30% (both models), 60% and 80% (1.7B) ran on two seeds (3407, 3408), the other
 *   sets on one (formula/tabular/prototypes/0.14-confirmation/b9-readings.json); five sets per model; no intervals.
 * - SEPARATION: aseryx_benchmarks benchmarks/reports/runs/2026-12-08-0.14l-2-text-codes.md, the build 0.14 ships
 *   (the release equals it on every output, release-compare above).
 * - BRIDGE: tables built from the 2,090 notes of a public medical-calculator dataset, appraised by 0.14.0 (engine 0.19.1) with
 *   the label column declared. wrongLabels is the HEART score table, 184 rows: label signal and readiness from
 *   aseryx_benchmarks benchmarks/reports/runs/2026-12-11-halo-medcalc-qwen.md, section 8 (clean 85.9; 15% and 30% of
 *   answers replaced, the mean of three copies each, the range of the three in brackets; readiness 98 on every copy,
 *   traced in 2026-12-11-heart-score-trace.md). repeatedRows is CHA2DS2-VASc, 493 notes: 2026-12-12-halo-medcalc-g-label-tables.md,
 *   Results (one row per note, 86 and 85.68; every row kept, 884 rows, 44 and 85.68).
 */

export const RELEASE_PAGE = 'https://github.com/Aseryx/aseryx_research/blob/main/0-14/release.md';

export const LAYER1 = {
  heldout: { set7GoodAboveDirtyPct: 95.6, stabilityHeld: 225, stabilityDraws: 240 },
  attacks: { property: 70, propertyOf: 70, design: 29, designOf: 30, before: 59 },
  cleanml: { pairs: 15, counted: 10, rankCorrelation: 0.831, before: 0.806 },
};

/** Readiness and label signal on one table as one thing changes; each is on a scale of 0 to 100, label signal as an AUC percentage. */
export const BRIDGE = {
  wrongLabels: {
    table: 'HEART score',
    rows: 184,
    steps: [
      { label: '0%', readiness: 98, signal: 85.9 },
      { label: '15%', readiness: 98, signal: 77.1, range: [76.4, 78.3] },
      { label: '30%', readiness: 98, signal: 65.4, range: [63.6, 67.0] },
    ],
  },
  repeatedRows: {
    table: 'CHA2DS2-VASc',
    notes: 493,
    rows: 884,
    steps: [
      { label: 'One row per note', readiness: 86, signal: 85.7 },
      { label: 'Every row kept', readiness: 44, signal: 85.7 },
    ],
  },
};

/** Share of pairs ordered as the tree model's accuracy, risk arm, 0.14.0. */
export const DAMAGE_AGREEMENT = [
  { damage: 'Wrong labels', score: 90.2, signal: 83.5 },
  { damage: 'Conflicting labels', score: 86.6, signal: 81.5 },
  { damage: 'Blank cells', score: 75.2, signal: 69.7 },
  { damage: 'Invalid cells', score: 71.4, signal: 65.5 },
  { damage: 'Duplicated rows', score: 52.9, signal: null },
];

/**
 * B9, the 0.14 (stack) column: each training set's mean row accuracy for the model fine-tuned on it, and the same
 * set's mean score and mean label signal (ppm) over its 29 tables. `rate` is the share of damaged rows; `damage`
 * names the damage, `wrong` (TV3, wrong labels), `blank` (TV6) or `dup` (TV1).
 */
export const TRAINING_SETS = [
  {
    model: '1.7B',
    sets: [
      { damage: 'clean', rate: 0, accuracy: 53.19, score: 95.66, signal: 872748 },
      { damage: 'wrong', rate: 5, accuracy: 51.21, score: 95.48, signal: 818903 },
      { damage: 'wrong', rate: 30, accuracy: 45.54, score: 95.31, signal: 644640 },
      { damage: 'wrong', rate: 60, accuracy: 36.0, score: 95.24, signal: 546838 },
      { damage: 'wrong', rate: 80, accuracy: 27.69, score: 95.34, signal: 618153 },
    ],
  },
  {
    model: '9B',
    sets: [
      { damage: 'clean', rate: 0, accuracy: 59.48, score: 95.66, signal: 872748 },
      { damage: 'wrong', rate: 15, accuracy: 52.58, score: 95.45, signal: 740750 },
      { damage: 'wrong', rate: 30, accuracy: 47.29, score: 95.31, signal: 644640 },
      { damage: 'blank', rate: 30, accuracy: 55.54, score: 69.55, signal: 823761 },
      { damage: 'dup', rate: 30, accuracy: 56.29, score: 71.24, signal: 872748 },
    ],
  },
];

/** B9: Spearman rank correlation of each reading with the model's mean accuracy over its five sets, on 0.14. */
export const RANK_AGREEMENT = [
  { model: '1.7B', score: 0.7, signal: 0.9 },
  { model: '9B', score: 0.2, signal: 0.975 },
];

export const SEPARATION = {
  planted: { flagged: 33, of: 36 },
  clean: { flagged: 0, of: 36 },
  realFiles: { flagged: 15, of: 641 },
  pairSides: { flagged: 0, of: 30 },
  // The 15 census files it flagged: file and column, from 0.14l-separation.md; the trace in 0.14l-2-text-codes.md puts 6 down to
  // a key or an order that tracks the label, 2 to a faulty saved label and 7 to a real strong feature
  flaggedFiles: [
    ['iris.csv', 'Id'],
    ['titanic.csv', 'pclass'],
    ['northwind_order_details.csv', 'OrderID'],
    ['chinook_track.csv', 'GenreId'],
    ['pokemon.csv', 'Total'],
    ['a63_uci_phiusiil.csv', 'URLSimilarityIndex'],
    ['a69_uci_seoul_bike.csv', 'Rented Bike Count'],
    ['a72_us_fta_ntd_monthly.csv', 'NTD ID'],
    ['a14_metropt3.csv', 'column_1'],
    ['a36_uci_room_occupancy.csv', 'S1_Light'],
    ['a26_us_fiscal_rates_of_exchange.json', 'record_fiscal_quarter'],
    ['b04_fr_ameli_comorbidites.json', 'top'],
    ['b16_fr_baac_usagers_2023.csv', 'locp'],
    ['b13_gppd.json', 'estimated_generation_note_2017'],
    ['r02_eia930_2024h1.jsonl', 'Balancing Authority'],
  ],
  traceKinds: { key: 6, faultyLabel: 2, feature: 7 },
};

export const SIGNAL_BANDS = { strong: 960000, moderate: 860000 };
