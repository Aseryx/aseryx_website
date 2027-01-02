import { BOARD_VERSIONS } from '../../data/boardVersions.js';
import { HELDOUT9, ATTACK_CASES } from '../../data/versionTests.js';
import { HELD_VERSIONS, FIRST_V, LAST_TESTED, HELD_V } from './boardData.js';
import { pct, of } from './format.js';

export const EVERY_TEST = [
  {
    label: 'Good and dirty pairs in order, on the files the rules were tuned on',
    detail: `${BOARD_VERSIONS[0].good} known-good and ${BOARD_VERSIONS[0].dirty} known-dirty files, counting each research pair's copy with errors; shows fit`,
    cells: HELD_VERSIONS.map((v) => pct(v.goodAboveDirtyPct)),
  },
  {
    label: 'Good and dirty pairs in order, on held-out set 9',
    detail: `${HELDOUT9.good} known-good and ${HELDOUT9.dirty} known-dirty files, unseen by ${FIRST_V} to ${LAST_TESTED}; ${HELD_V} was built after it was seen`,
    // 0.12 has no published share
    cells: [...HELDOUT9.marks[2].values, null, HELDOUT9.laterPairs],
  },
  {
    label: 'Attack cases passed',
    detail: 'Files built to break readiness; counted where a version reports what the case checks',
    cells: of(ATTACK_CASES.passed, ATTACK_CASES.judged),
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

export const SET9_FILES = HELDOUT9.good + HELDOUT9.dirty + HELDOUT9.usable + HELDOUT9.twins + HELDOUT9.checks;
