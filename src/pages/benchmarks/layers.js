import { TRAINING_SETS, RANK_AGREEMENT, SELECTION, LAYER1, SEPARATION, SIGNAL_BANDS } from '../../data/layerTests.js';
import { CHECKS, METHOD } from '../../data/benchmarks.js';
import { LAST_V } from './boardData.js';
import { capital, list, pct } from './format.js';

const WRONG_30 = TRAINING_SETS[0].sets.find((t) => t.damage === 'wrong' && t.rate === 30);

const CLEAN_17 = TRAINING_SETS[0].sets.find((t) => t.damage === 'clean');

const RANK_9B = RANK_AGREEMENT.find((r) => r.model === '9B');

export const RANK_17B = RANK_AGREEMENT.find((r) => r.model === '1.7B');

const pts = (v) => `${v < 0 ? '-' : '+'}${Math.abs(v).toFixed(1)}`;

export const GAIN1 = (v) => `${v < 0 ? '-' : '+'}${Math.abs(v).toFixed(1)}`;

export const GAIN = (v) => `${v < 0 ? '-' : '+'}${Math.abs(v).toFixed(3)}`;

export const GAIN_ROWS = SELECTION.fb.groups.map((g) => ({
  label: g.label,
  rows: [
    { name: 'Predictive signal', value: g.signal, tone: 'signal' },
    { name: 'Readiness', value: g.readiness, tone: 'readiness' },
  ],
}));

export const VS_ALL_ROWS = [
  { label: 'Predictive signal’s five blocks against all ten, 30% of labels wrong', rows: SELECTION.fb.vsAll.map((v) => ({ name: v.label.endsWith('tree model') ? 'Tree model' : 'Linear model', value: v.signal, tone: 'signal' })) },
];

export const LLM_ROWS = [
  {
    label: 'Predictive signal’s pick against a random pick',
    rows: [
      { name: 'Both tables', value: SELECTION.llm2.gap, tone: 'signal' },
      ...SELECTION.llm2.tables.map((t) => ({ name: t.name, value: [t.gap], tone: 'signal' })),
    ],
  },
  {
    label: 'Predictive signal’s pick against all ten blocks',
    rows: [
      { name: 'Both tables', value: SELECTION.llm2.vsAll, tone: 'signal' },
      ...SELECTION.llm2.tables.map((t) => ({ name: t.name, value: [t.vsAll], tone: 'signal' })),
    ],
  },
];

export const PHASE_F_TOP = [...SELECTION.phaseF.tasks]
  .flatMap((t) => [
    { task: t.task, model: 'tree', value: t.tree[0], seeds: t.tree[1] },
    { task: t.task, model: 'linear', value: t.linear[0], seeds: t.linear[1] },
  ])
  .sort((a, b) => b.value - a.value);

/** Each layer's job and its headline figures, every one from layerTests.js, readinessBoard.js or benchmarks.js. */
export const LAYERS = [
  {
    id: 'readiness',
    eyebrow: 'Layer 1',
    title: 'Readiness',
    summaryTitle: 'Readiness',
    jump: 'Jump to readiness tests',
    lede: `Is the table clean and well-formed? ${LAST_V} on every test group: the board, the attack cases, the cleaning pairs and the held-out sets.`,
    rows: [
      ['Gives', 'A score from 0 to 100 and its band'],
      ['Checks', capital(list(CHECKS.map((c) => c.name.toLowerCase())))],
      ['Trust', 'Proven for every appraisal; anyone can check the proof'],
    ],
    figures: [
      { value: `${METHOD.marks.good90} of ${METHOD.marks.good}`, note: 'known-good files at 90 or more' },
      { value: pct(METHOD.marks.goodAboveDirtyPct), note: 'good above dirty, every pair' },
      { value: `${LAYER1.attacks.property} of ${LAYER1.attacks.propertyOf}`, note: 'property attack cases held' },
      { value: `${LAYER1.heldout.stabilityHeld} of ${LAYER1.heldout.stabilityDraws}`, note: "row samples keep their full file's band and score" },
    ],
  },
  {
    id: 'signal',
    eyebrow: 'Layer 2',
    title: 'Signal',
    summaryTitle: 'Predictive signal',
    jump: 'Jump to the predictive signal tests',
    lede: 'What can a model learn from the table? Tested against models trained on clean and damaged copies of real tables.',
    rows: [
      ['Gives', 'Predictive signal (strong, moderate or weak), and whether one column predicts the label'],
      ['Reads', 'The label column you name, or the one detected'],
      ['Trust', 'Measured inside an attested enclave; it never changes the score'],
    ],
    figures: [
      {
        value: `+${SELECTION.llm2.gap[0].toFixed(1)}`,
        note: `points of accuracy on Qwen3.5-2B for the half of a training set predictive signal picks over a random half; level with all ten blocks on half the data`,
      },
      { value: String(RANK_9B.signal), note: 'how closely predictive signal ranks the 9B model\'s training sets as the model does (1 is the same order), over five training sets per model' },
      { value: (CLEAN_17.accuracy - WRONG_30.accuracy).toFixed(2), note: 'points of accuracy the 1.7B model lost at 30% wrong labels' },
      { value: `${SEPARATION.planted.flagged} of ${SEPARATION.planted.of}`, note: 'planted copies of the label caught' },
    ],
  },
];

/** How predictive signal is read, for "How the score works". */
export const LABEL_SIGNAL_RULES = [
  ['Measures', 'How well the other columns predict the label, as a five-fold cross-validated AUC over a sample of the rows.'],
  ['Bands', `Strong at ${(SIGNAL_BANDS.strong / 1e6).toFixed(3)} or more, moderate at ${(SIGNAL_BANDS.moderate / 1e6).toFixed(3)} or more, weak below.`],
  ['Not measured', 'When no label is named or detected, the label has one value, or fewer than 20 rows are sampled.'],
  ['Separation flag', 'One column alone separates the labels almost perfectly. A copy of the label shows up this way, but so can a key.'],
  ['Spelling', `A label written 3 or 3.0 trains a model the same: ${SELECTION.labelSpelling.canonical.toFixed(1)}% against ${SELECTION.labelSpelling.mixed.toFixed(1)}% on one table, a gap of ${pts(SELECTION.labelSpelling.gap[0])} points [${pts(SELECTION.labelSpelling.gap[1])}, ${pts(SELECTION.labelSpelling.gap[2])}] that the test cannot tell from none.`],
  ['Trust', 'Measured inside a secure enclave and attested. The proof covers readiness, not predictive signal.'],
];
