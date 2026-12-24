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
 *   does; 50% is chance. scorePairs and signalPairs are the pairs each reading was graded on (pairs_0_14_0 of the same
 *   file, tree model, risk arm): a pair with equal accuracy, or that the reading does not order, is left out. Duplicated
 *   rows give predictive signal no pairs.
 * - RANK_AGREEMENT: aseryx_benchmarks benchmarks/reports/runs/2026-12-08-0.14-confirmation.md,
 *   B9: language models fine-tuned on the same 29 tables, clean and damaged, and the same sets appraised by 0.14.
 *   The clean sets and wrong labels at 30% (both models), 60% and 80% (1.7B) ran on two seeds (3407, 3408), the other
 *   sets on one (formula/tabular/prototypes/0.14-confirmation/b9-readings.json); five sets per model; no intervals.
 *   The row accuracies in TRAINING_SETS are those of the report's correction of 2026-12-22 (a label written in quotes is
 *   read as the reply is); the order of the sets and the rank correlations are the same either way.
 * - SEPARATION: aseryx_benchmarks benchmarks/reports/runs/2026-12-08-0.14l-2-text-codes.md, the build 0.14 ships
 *   (the release equals it on every output, release-compare above).
 * - BRIDGE: tables built from the 2,090 notes of a public medical-calculator dataset, appraised by 0.14.0 (engine 0.19.1) with
 *   the label column declared. wrongLabels is the HEART score table, 184 rows: predictive signal and readiness from
 *   aseryx_benchmarks benchmarks/reports/runs/2026-12-11-halo-medcalc-qwen.md, section 8 (clean 85.9; 15% and 30% of
 *   answers replaced, the mean of three copies each, the range of the three in brackets; readiness 98 on every copy,
 *   traced in 2026-12-11-heart-score-trace.md). repeatedRows is CHA2DS2-VASc, 493 notes: 2026-12-12-halo-medcalc-g-label-tables.md,
 *   Results (one row per note, 86 and 85.68; every row kept, 884 rows, 44 and 85.68).
 *
 * Choosing training data (SELECTION), from the merged reports in aseryx_benchmarks benchmarks/reports/runs/:
 * - fb: 2026-12-15-phase-fb-selection.md (Phase F-b, #423): the mean macro AUC difference against five random blocks
 *   with a 95% interval from a bootstrap over tasks, on the 4 primary Track T tables (5 block seeds each) at 30% wrong
 *   labels and the same 4 at 15%; predictive signal is arm L, readiness (the Score) arm S; vsAll is arm L minus all ten blocks.
 * - llm: 2026-12-15-f-llm.md (F-LLM, #422): Qwen3.5-2B fine-tuned on the five blocks predictive signal picks or five random
 *   blocks, hotel_reservations and house16, 3 block seeds, 2 training seeds; accuracy in %, the gap in points.
 * - llm2: 2026-12-15-f-llm-2.md (F-LLM-2, #443): the same test with every training item repeated three times, block seeds 4 to 6, and
 *   all ten blocks as a third arm; gaps in points with 95% intervals; predictive signal's pick trains on 750 rows and 282 steps, all ten on 1,500 and 563.
 * - llm4b: 2026-12-15-f-llm-4b.md: llm2's test on Qwen3.5-4B, on the same pools.
 * - phaseF: 2026-12-14-phase-f-selection.md (Phase F, #415): CleanML, 12 tasks; the mean gain of the five clean blocks over
 *   five random blocks (O minus R, macro AUC) per task, with the number of five block seeds on which its interval is above 0.
 * - labelSpelling: 2026-12-15-0.15a-model-test.md (F1 model test, #421): Wells' PE, Qwen3.5-2B, 3 training seeds per arm.
 */

/** The two research releases on Zenodo (aseryx_research tags research-2026-12-v1 and research-2026-12-v2). */
export const RELEASES = [
  { id: 'A', title: 'Held-out tests of the readiness score', doi: '10.5281/zenodo.25254526' },
  { id: 'B', title: 'Training value of the readiness score and label signal', doi: '10.5281/zenodo.25257427' },
];

export const RELEASE_PAGE = 'https://github.com/Aseryx/aseryx_research/blob/main/0-14/release.md';

export const LAYER1 = {
  heldout: { set7GoodAboveDirtyPct: 95.6, stabilityHeld: 225, stabilityDraws: 240 },
  attacks: { property: 70, propertyOf: 70, design: 29, designOf: 30, before: 59 },
  cleanml: { pairs: 15, counted: 10, rankCorrelation: 0.831, before: 0.806 },
};

/** Readiness and predictive signal (held as an AUC, shown as 0 to 100) on one table as one thing changes. */
export const BRIDGE = {
  wrongLabels: {
    table: 'HEART score',
    rows: 184,
    steps: [
      { label: '0%', readiness: 98, signal: 0.859 },
      { label: '15%', readiness: 98, signal: 0.771, range: [0.764, 0.783] },
      { label: '30%', readiness: 98, signal: 0.654, range: [0.636, 0.67] },
    ],
  },
  repeatedRows: {
    table: 'CHA2DS2-VASc',
    notes: 493,
    rows: 884,
    steps: [
      { label: 'One row per note', readiness: 86, signal: 0.857 },
      { label: 'Every row kept', readiness: 44, signal: 0.857 },
    ],
  },
};

/** Share of pairs ordered as the tree model's accuracy, risk arm, 0.14.0. */
export const DAMAGE_AGREEMENT = [
  { damage: 'Wrong labels', score: 90.2, signal: 83.5, scorePairs: 133, signalPairs: 1439 },
  { damage: 'Conflicting labels', score: 86.6, signal: 81.5, scorePairs: 997, signalPairs: 1439 },
  { damage: 'Blank cells', score: 75.2, signal: 69.7, scorePairs: 1160, signalPairs: 1434 },
  { damage: 'Invalid cells', score: 71.4, signal: 65.5, scorePairs: 1160, signalPairs: 1393 },
  { damage: 'Duplicated rows', score: 52.9, signal: null, scorePairs: 966, signalPairs: null },
];

/** B9: Spearman rank correlation of each reading with the model's mean accuracy over its five sets, on 0.14. */
export const TRAINING_SETS = [
  {
    model: '1.7B',
    sets: [
      { damage: 'clean', rate: 0, accuracy: 54.23, score: 95.66, signal: 872748 },
      { damage: 'wrong', rate: 5, accuracy: 52.25, score: 95.48, signal: 818903 },
      { damage: 'wrong', rate: 30, accuracy: 45.98, score: 95.31, signal: 644640 },
      { damage: 'wrong', rate: 60, accuracy: 36.29, score: 95.24, signal: 546838 },
      { damage: 'wrong', rate: 80, accuracy: 27.98, score: 95.34, signal: 618153 },
    ],
  },
  {
    model: '9B',
    sets: [
      { damage: 'clean', rate: 0, accuracy: 60.46, score: 95.66, signal: 872748 },
      { damage: 'wrong', rate: 15, accuracy: 53.54, score: 95.45, signal: 740750 },
      { damage: 'wrong', rate: 30, accuracy: 48.23, score: 95.31, signal: 644640 },
      { damage: 'blank', rate: 30, accuracy: 56.58, score: 69.55, signal: 823761 },
      { damage: 'dup', rate: 30, accuracy: 57.25, score: 71.24, signal: 872748 },
    ],
  },
];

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

export const SELECTION = {
  fb: {
    pools: 75,
    // Gain over five random blocks, mean macro AUC difference with its 95% interval: [value, low, high].
    groups: [
      { label: '30% of labels wrong, tree model', signal: [0.0422, 0.024, 0.0672], readiness: [0.0037, -0.0096, 0.0169] },
      { label: '30% of labels wrong, linear model', signal: [0.0126, 0.008, 0.0153], readiness: [-0.0025, -0.0062, 0.0041] },
      { label: '15% of labels wrong, tree model', signal: [0.0216, 0.0121, 0.0331], readiness: [0.0028, 0.0011, 0.0053] },
      { label: '15% of labels wrong, linear model', signal: [0.0057, 0.0035, 0.0078], readiness: [0.0017, 0.0014, 0.002] },
    ],
    // Predictive signal's pick minus all ten blocks, at 30%.
    vsAll: [
      { label: 'Against all ten blocks, tree model', signal: [0.0194, 0.0117, 0.0272] },
      { label: 'Against all ten blocks, linear model', signal: [0.0038, 0.0011, 0.0079] },
    ],
  },
  llm: {
    // Accuracy in %: predictive signal's pick, a random pick, the table's majority-class rate; gap in points with its interval (pooled only).
    pooled: { signal: 76.8, random: 70.7, gap: [6.1, 4.2, 8.1] },
    tables: [
      { name: 'hotel_reservations', signal: 74.1, random: 67.7, majority: 67.0, gap: 6.4 },
      { name: 'house16', signal: 79.4, random: 73.6, majority: 68.0, gap: 5.8 },
    ],
    collapsed: { random: 5, signal: 2, of: 12 },
  },
  llm2: {
    // Accuracy in %: predictive signal's pick, a random pick, all ten blocks; pooled over the two tables, 600 questions per arm.
    pooled: { signal: 81.5, random: 78.1, all: 80.8 },
    // Predictive signal's pick minus a random pick, and minus all ten blocks, in points: [value, low, high].
    gap: [3.4, 1.7, 5.0],
    vsAll: [0.7, -0.6, 1.9],
    // Per table: accuracy of predictive signal's pick, a random pick and all ten blocks, and the gap to a random pick in points.
    tables: [
      { name: 'hotel_reservations', signal: 80.6, random: 78.1, all: 80.3, gap: 2.4, vsAll: 0.2 },
      { name: 'house16', signal: 82.4, random: 78.1, all: 81.3, gap: 4.3, vsAll: 1.1 },
    ],
    detectable: 2.3,
    detectableVsAll: 1.8,
    // Rows and steps per run: predictive signal's pick and a random pick, then all ten blocks.
    half: { rows: 750, steps: 282 },
    all: { rows: 1500, steps: 563 },
    collapsed: 0,
    of: 36,
  },
  llm4b: {
    pooled: { signal: 79.8, random: 72.5, all: 80.0 },
    gap: [7.2, 5.4, 9.2],
    vsAll: [-0.2, -1.3, 0.9],
    // Runs that answered one class for 90% or more of the questions, all of them on one random pick.
    collapsed: 2,
    of: 36,
  },
  phaseF: {
    headroomPairs: 1,
    pairs: 24,
    tasks: [
      { task: 'inconsistency_Company', tree: [0.005, 0], linear: [0.004, 1] },
      { task: 'inconsistency_Movie', tree: [0.003, 0], linear: [-0.002, 0] },
      { task: 'inconsistency_Restaurant', tree: [0.003, 1], linear: [0.005, 0] },
      { task: 'mislabel_Credit_major', tree: [0.038, 3], linear: [0.004, 1] },
      { task: 'mislabel_EEG_major', tree: [0.002, 2], linear: [-0.002, 1] },
      { task: 'mislabel_USCensus_major', tree: [0.004, 1], linear: [0.001, 0] },
      { task: 'mv_Airbnb', tree: [-0.003, 0], linear: [-0.001, 0] },
      { task: 'mv_Credit', tree: [0.004, 0], linear: [-0.003, 0] },
      { task: 'mv_Marketing', tree: [-0.007, 0], linear: [0.001, 0] },
      { task: 'mv_USCensus', tree: [0.001, 0], linear: [0.001, 1] },
      { task: 'outlier_Airbnb', tree: [-0.012, 0], linear: [-0.004, 0] },
      { task: 'outlier_Credit', tree: [-0.011, 0], linear: [0.092, 5] },
    ],
  },
  labelSpelling: { canonical: 70.0, mixed: 70.8, gap: [-0.8, -3.0, 1.1], detectable: 2.9 },
};
