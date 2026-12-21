import { BOARD_VERSIONS } from '../../data/boardVersions.js';
import { HELDOUT9, HELDOUT8_PAIRS, HELDOUT7_PAIRS, ATTACK_CASES, STABILITY } from '../../data/versionTests.js';
import { HELD_VERSIONS, FIRST_V, LAST_TESTED, HELD_V, LAST_V } from './boardData.js';
import { pct, of, share } from './format.js';

export const EVERY_TEST = [
  {
    label: 'Good and dirty pairs in order, on the files the rules were tuned on',
    detail: `${BOARD_VERSIONS[0].good} known-good and ${BOARD_VERSIONS[0].dirty} known-dirty files, counting each research pair's copy with errors; shows fit`,
    cells: HELD_VERSIONS.map((v) => pct(v.goodAboveDirtyPct)),
  },
  {
    label: 'Good and dirty pairs in order, on held-out set 9',
    detail: `${HELDOUT9.good} known-good and ${HELDOUT9.dirty} known-dirty files, unseen by ${FIRST_V} to ${LAST_TESTED}; 0.12 and ${HELD_V} were built after it was seen`,
    cells: HELDOUT9.marks[2].values,
  },
  {
    label: 'Good and dirty pairs in order, on held-out set 8',
    detail: 'The 66 real exports that could be rebuilt unchanged, in CSV, TSV, JSON and JSONL',
    cells: HELDOUT8_PAIRS,
  },
  {
    label: 'Good and dirty pairs in order, on held-out set 7',
    detail: '10 known-good and 9 known-dirty files, with robustness files',
    cells: HELDOUT7_PAIRS,
  },
  {
    label: 'Attack cases passed',
    detail: 'Files built to break the score; counted where a version reports what the case checks',
    cells: of(ATTACK_CASES.passed, ATTACK_CASES.judged),
  },
  {
    label: "Samples that keep their full file's score",
    detail: `${STABILITY.draws} samples of 100 to 10,000 rows, in the same band and within 5 points`,
    cells: of(STABILITY.held, STABILITY.draws),
  },
  {
    label: "Samples of 1,000 rows that keep their full file's score",
    detail: `The ${STABILITY.at1000.draws} of those samples drawn at 1,000 rows`,
    cells: of(STABILITY.at1000.held, STABILITY.at1000.draws),
  },
];

export const HELDOUT9_ROWS = HELDOUT9.marks.map((m) => ({ label: m.mark, detail: `${m.needed} needed`, cells: m.values, met: m.met }));

// Each mark as a share, with the range its 95% interval covers on the line below
export const HELDOUT9_INTERVAL_ROWS = HELDOUT9.intervals.map((m) => ({
  label: m.mark,
  cells: m.values.map(([share, low, high]) => (
    <>
      <span className="block">{pct(share)}</span>
      <span className="block text-ink-muted">
        {low} to {high}
      </span>
    </>
  )),
}));

// 0.14 read set 9 in development, after the set was seen, and is level with 0.13 on every mark
// (aseryx_benchmarks benchmarks/reports/runs/2026-12-10-0.14-release-compare.md); it has a share and no interval.
export const SET9_MARKS = HELDOUT9.intervals.map((m, i) => ({
  mark: m.mark,
  need: share(HELDOUT9.marks[i].needed),
  values: [...m.values, [m.values[m.values.length - 1][0]]],
}));

export const SET9_SEEN = ['0.12', '0.13', LAST_V];

export const SET9_FILES = HELDOUT9.good + HELDOUT9.dirty + HELDOUT9.usable + HELDOUT9.twins + HELDOUT9.checks;
