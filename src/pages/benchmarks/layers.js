import { RANK_AGREEMENT, SELECTION, LAYER1, SEPARATION } from '../../data/layerTests.js';
import { CHECKS, METHOD } from '../../data/benchmarks.js';
import { BOARD_VERSIONS } from '../../data/boardVersions.js';
import { HELDOUT9, HELDOUT_LATER } from '../../data/versionTests.js';
import { LAST_TESTED } from './boardData.js';
import { pct } from './format.js';

const SET9 = HELDOUT9.intervals.find((m) => m.mark === 'Good and dirty pairs with the good file higher');

/** Good above dirty on held-out sets 9 to 14, each by the newest version the set was registered for. */
const SHARES = [
  SET9.values[BOARD_VERSIONS.findIndex((v) => v.version === LAST_TESTED)][0],
  ...HELDOUT_LATER.filter((h) => h.pct).map((h) => h.pct[1]),
].map(Math.round);

const NEW_FILE_SHARES = `${Math.min(...SHARES)} to ${Math.max(...SHARES)}%`;

const RANK_9B = RANK_AGREEMENT.find((r) => r.model === '9B');

export const GAIN1 = (v) => `${v < 0 ? '-' : '+'}${Math.abs(v).toFixed(1)}`;

export const GAIN = (v) => `${v < 0 ? '-' : '+'}${Math.abs(v).toFixed(3)}`;

/** Each layer's job, how it is worked out and its headline figures, every one from layerTests.js, readinessBoard.js or benchmarks.js. */
export const LAYERS = [
  {
    id: 'readiness',
    eyebrow: 'Layer 1',
    title: 'Readiness',
    lede: 'Is the table clean and well-formed?',
    formula: {
      title: 'What goes into it',
      note: `${CHECKS.length} checks, multiplied together, so one bad part pulls the whole score down.`,
      parts: CHECKS.map((c) => [c.name, c.asks]),
    },
    rows: [
      ['Gives', 'A score from 0 to 100'],
      ['Trust', 'Proven for every assessment; anyone can check the proof'],
    ],
    figures: [
      { value: pct(METHOD.marks.goodAboveDirtyPct), note: 'good above dirty, on files the rules were built on' },
      { value: NEW_FILE_SHARES, note: 'good above dirty, on new files, under earlier versions' },
      { value: `${LAYER1.attacks.property} of ${LAYER1.attacks.propertyOf}`, note: 'property attack cases held' },
      { value: `${LAYER1.heldout.stabilityHeld} of ${LAYER1.heldout.stabilityDraws}`, note: "row samples land within 5 points of their full file's score" },
    ],
  },
  {
    id: 'signal',
    eyebrow: 'Layer 2',
    title: 'Predictive signal',
    lede: 'Can a model learn the answer column from the other columns?',
    formula: {
      title: 'How it is worked out',
      note: 'A model is trained and tested on a sample of the rows.',
      parts: [
        ['Take the answer column', 'The one the owner names, or the one detected.'],
        ['Train and test', 'Predict the answers from the other columns, five times, on rows held back.'],
        ['Compare with chance', '0 is no better than guessing. 100 tells the answers apart every time.'],
        ['Check each column alone', 'Flag any single column that nearly gives the answer away.'],
      ],
    },
    rows: [
      ['Gives', 'Predictive signal from 0 to 100, and whether one column predicts the answer'],
      ['Reads', 'The answer column you name, or the one detected'],
      ['Trust', 'Measured inside an attested enclave; it never changes readiness'],
    ],
    figures: [
      { value: '93.8%', note: 'of called pairs of clean sets, the one with more predictive signal trained the better tree model. Research release to follow.' },
      { value: String(RANK_9B.signal), note: 'how closely predictive signal ranks the 9B model\'s training sets as the model does, over five training sets' },
      { value: `+${SELECTION.llm2.gap[0].toFixed(1)}`, note: 'points of accuracy on Qwen3.5-2B for the half predictive signal picks over a random half, on two tables' },
      { value: `${SEPARATION.planted.flagged} of ${SEPARATION.planted.of}`, note: 'planted copies of the label caught' },
    ],
  },
];

/** How predictive signal is read, for "How the score works". */
export const LABEL_SIGNAL_RULES = [
  ['Measures', 'How well the other columns predict the answer column, from five-fold cross-validation over a sample of the rows.'],
  ['Scale', '0 to 100. 0 is no better than chance; 100 is the label told apart every time.'],
  ['Not measured', 'When no answer column is named or detected, when it has one value, or when fewer than 20 rows are sampled.'],
  ['Separation flag', 'One column alone separates the labels almost perfectly. A copy of the label shows up this way, but so can a key.'],
  ['Spelling', `A label written 3 or 3.0 trains a model the same: ${SELECTION.labelSpelling.canonical.toFixed(1)}% against ${SELECTION.labelSpelling.mixed.toFixed(1)}% on one table, a gap of ${GAIN1(SELECTION.labelSpelling.gap[0])} points [${GAIN1(SELECTION.labelSpelling.gap[1])}, ${GAIN1(SELECTION.labelSpelling.gap[2])}] that the test cannot tell from none.`],
  ['Trust', 'Measured inside a secure enclave and attested. The proof covers readiness, not predictive signal.'],
];
