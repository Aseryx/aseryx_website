import BOARD_ROWS, { BOARD_FIELDS, BOARD_PAIRS } from '../../data/readinessBoard.js';
import { BOARD_HISTORY, BOARD_VERSIONS } from '../../data/boardVersions.js';
import { BOARD_PREDICTIVE_SIGNAL } from '../../data/boardPredictiveSignal.js';
import { capital } from './format.js';

export const FIELD_LABEL = Object.fromEntries(BOARD_FIELDS.map((f) => [f.id, f.label]));

export const STATE = {
  ranked: 'Ranked',
  low: 'Low confidence',
  gen: 'Generated data',
  size: 'Size not checked',
  copy: 'Copy differs',
  held: 'Held back',
  insufficient: 'Insufficient rows',
};

// Every dataset the board shows a score for, with its score in each version, and those labelled before scoring
const SCORED = BOARD_ROWS.filter((r) => r.score != null).map((r) => ({ ...r, history: BOARD_HISTORY[r.key] }));

export const LABELLED = SCORED.filter((r) => r.group);

export const GOOD = LABELLED.filter((r) => r.group === 'good');

export const DIRTY = LABELLED.filter((r) => r.group === 'dirty');

// Every known-dirty dataset on the board, with or without a score; with each research pair's copy with errors, the corpus's known-dirty files
export const DIRTY_ALL = BOARD_ROWS.filter((r) => r.group === 'dirty');

export const GOOD_AT_90 = GOOD.filter((r) => r.score >= 90).length;

export const DIRTY_UNDER_70 = DIRTY.filter((r) => r.score < 70).length;

// Misses: a known-good dataset under 90 or a known-dirty one at 70 or more, worst first
export const MISSES = [
  ...GOOD.filter((r) => r.score < 90).sort((a, b) => a.score - b.score),
  ...DIRTY.filter((r) => r.score >= 70).sort((a, b) => b.score - a.score),
];

// Research pairs: the ones whose errors the benchmark labelled, biggest gap first
const ERRORS = { mv: 'missing values', outlier: 'outliers', mislabel: 'wrong labels', inconsistency: 'inconsistent values' };

const pairLabel = (p) => {
  const [type, ...rest] = p.name.split('_');
  if (ERRORS[type]) return { name: rest.join(' ').replace(/ major$/, ''), errors: ERRORS[type] };
  return { name: capital(p.name.replace('_', ' ')), errors: 'mixed errors' };
};

export const PAIRS = BOARD_PAIRS.filter((p) => p.counted)
  .map((p) => ({ ...p, ...pairLabel(p), gap: p.clean - p.dirty }))
  .sort((a, b) => b.gap - a.gap || b.clean - a.clean);

export const PAIRS_HIGHER = PAIRS.filter((p) => p.gap > 0).length;

export const PAIRS_LEVEL = PAIRS.filter((p) => p.gap === 0);

export const PAIRS_LOWER = PAIRS.filter((p) => p.gap < 0).length;

export const FIRST_V = BOARD_VERSIONS[0].version;

export const LAST_V = BOARD_VERSIONS[BOARD_VERSIONS.length - 1].version;

// The versions the held-out sets, the attack cases and the sample tests below were run on; the newest version has scored no held-out set yet
export const HELD_VERSIONS = BOARD_VERSIONS.slice(0, -1);

export const HELD_V = HELD_VERSIONS[HELD_VERSIONS.length - 1].version;

// The versions held-out sets 8 and 9, the attack cases and the sample tests were run on together
const TESTED_VERSIONS = BOARD_VERSIONS.slice(0, 6);

export const LAST_TESTED = TESTED_VERSIONS[TESTED_VERSIONS.length - 1].version;

// Board rows with a recorded download source
export const SOURCED = BOARD_ROWS.filter((r) => r.source).length;

export const SIGNAL_BAND_CROSSERS = BOARD_ROWS.filter((r) => (BOARD_PREDICTIVE_SIGNAL[r.key]?.[2] ?? 1) > 1).map((r) => r.name);

export const SIGNAL_MEASURED = BOARD_ROWS.filter((r) => BOARD_PREDICTIVE_SIGNAL[r.key]).length;

export const joinNames = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);
