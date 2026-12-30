import { ATTACK_CASES, HELDOUT9, HELDOUT_LATER } from '../../data/versionTests.js';
import { ChartCard } from './parts.jsx';
import { HELD_V, FIRST_V, LAST_TESTED, HELD_VERSIONS, TESTED_VERSIONS } from './boardData.js';
import { HELDOUT9_ROWS, HELDOUT9_INTERVAL_ROWS, EVERY_TEST } from './testData.jsx';
import { VersionTable } from './VersionHistory.jsx';
import { RESEARCH } from './methodData.jsx';
import { pct, span } from './format.js';

/** The held-out sets and version comparisons in full. */
const PastVersions = () => (
          <div id="past-versions" className="space-y-6 pt-2">
            <p>
              Held-out sets were picked after the versions they test were frozen and labelled before download. Set 9 tests{' '}
              {FIRST_V} to {LAST_TESTED}; sets 10 to 15 test {LAST_TESTED}, 0.12 and {HELD_V}.
            </p>
        <ChartCard
            id="heldout9"
            title={`Held-out set 9: ${FIRST_V} to ${LAST_TESTED} on the same files`}
            note={`${HELDOUT9.good} known-good, ${HELDOUT9.dirty} known-dirty and ${HELDOUT9.usable} usable real exports (usable files have only small documented defects, are expected to score 70 to 89 and sit outside the marks), ${HELDOUT9.twins} copies of clean files with errors added and ${HELDOUT9.checks} automatic-check cases, picked after ${FIRST_V} to ${LAST_TESTED} were frozen, labelled before download and scored once by each. A file a version cannot read meets no mark. Figures in bold met the mark.`}
            shown={`${TESTED_VERSIONS.length} versions`}
            footer={`None of these versions met all five marks. Every version from 0.7 to ${LAST_TESTED} puts good files at 90 or more where ${FIRST_V} puts none. ${LAST_TESTED} keeps more dirty files under 70 than any of 0.7 to 0.10, clearly more than 0.7, 0.9 and 0.10; ${FIRST_V} keeps ${
              HELDOUT9.marks[1].values[0]
            }, because it scores almost every file low. On ranking good above dirty no version from ${FIRST_V} to ${LAST_TESTED} is clearly ahead of ${FIRST_V}: they range from ${span(
              HELDOUT9.goodAboveDirtyRange
            )}, with a margin of about 10 points either way, and the one clear difference is 0.10 and ${LAST_TESTED} ahead of 0.9. Of these, only ${LAST_TESTED} has automatic checks, so only it can meet that mark. ${HELD_V} puts the good file higher in ${HELDOUT9.laterPairs} of pairs, short of the 90% needed, and it was built after the set had been seen, so this is not a test on new files.`}
          >
            <VersionTable caption={`Versions ${FIRST_V} to ${LAST_TESTED} of the score on held-out set 9`} rows={HELDOUT9_ROWS} versions={TESTED_VERSIONS} />
          </ChartCard>
          <div className="mt-6">
            <ChartCard
              id="intervals"
              title="Held-out set 9: how sure each figure is"
              note="The same marks as shares, each with the range its 95% interval covers. A difference between two versions is clear only when the interval of that difference leaves out zero."
              shown={`${TESTED_VERSIONS.length} versions`}
              footer={`The intervals come from drawing the datasets again 10,000 times, a copy with errors added staying with its original. The clear differences: 0.7 to ${LAST_TESTED} each put more good files at 90 than ${FIRST_V}, and 0.8 fewer than 0.7. ${FIRST_V} keeps more dirty files under 70 than 0.7 to 0.10, 0.9 fewer than 0.8, and ${LAST_TESTED} more than 0.7, 0.9 and 0.10. 0.10 and ${LAST_TESTED} rank good above dirty higher than 0.9. 0.10 and ${LAST_TESTED} keep more clean originals at or above their copies than 0.8 and 0.9, and ${FIRST_V} more than 0.8. No other difference among ${FIRST_V} to ${LAST_TESTED} is clear, and that includes each of them against ${FIRST_V} on ranking good above dirty.`}
            >
              <VersionTable caption={`Versions ${FIRST_V} to ${LAST_TESTED} of the score on held-out set 9, with 95% intervals`} rows={HELDOUT9_INTERVAL_ROWS} versions={TESTED_VERSIONS} />
            </ChartCard>
          </div>
          <ul className="mt-6">
            <li id="heldout10-12" className="max-w-3xl border-t border-border py-6">
              <h3 className="text-heading-lg text-ink">Held-out sets 10 to 15</h3>
              <p className="mt-2 text-body text-ink-secondary">
                Each registered and timestamped before download, then scored once by the versions it was made for.
                Good files ranked above dirty ones, with the difference and its 95% interval:
              </p>
              <ul className="mt-3 space-y-2 text-body text-ink-secondary">
                {HELDOUT_LATER.map((h) => (
                  <li key={h.set}>
                    {h.text ? (
                      <>{h.text} </>
                    ) : (
                      <>
                        <span className="text-ink">Set {h.set}</span> ({h.good} good, {h.dirty} dirty): {h.base} {pct(h.pct[0])},{' '}
                        {h.later} {pct(h.pct[1])}, difference {h.diff}.{h.note ? ` ${h.note}` : ''}{' '}
                      </>
                    )}
                    <a className="underline underline-offset-2 hover:text-ink" href={`${RESEARCH}/tree/main/heldout${h.set}`} target="_blank" rel="noopener noreferrer">
                      Set {h.set} on GitHub
                    </a>
                  </li>
                ))}
              </ul>
            </li>
            <li id="heldout8" className="max-w-3xl border-t border-border py-6">
              <h3 className="text-heading-lg text-ink">Held-out set 8</h3>
              <p className="mt-2 text-body text-ink-secondary">
                32 known-good and 23 known-dirty real exports in CSV, TSV, JSON and JSONL, from 11 industries and 8 languages,
                labelled before download and scored once on 0.11 and 0.10. 0.11 kept all 23 dirty files under 70 but placed only
                9 of 32 good files at 90 or more, the same under-rating of good files as on set 9. Most good files lost points for blanks that are blank by design, such as
                optional fields and footnote columns, and for letters in ID and code columns.
              </p>
            </li>

          </ul>
        <div className="mt-6">
            <ChartCard
              id="chart-every-test"
              title={`${FIRST_V} to ${HELD_V} on the same tests`}
              note={`The same files for every version. From 0.8 to ${LAST_TESTED} each version passes more attack cases than the one before; on set 9, none of ${FIRST_V} to ${LAST_TESTED} ranks good above dirty clearly better than ${FIRST_V}. 0.12 and ${HELD_V} score from the data alone and pass ${ATTACK_CASES.passed[6]} and ${ATTACK_CASES.passed[7]} of the same attack cases.`}
              shown={`${HELD_VERSIONS.length} versions`}
              footer={`The attack cases grew with the versions: each was written after a break was found in an earlier version, and ${LAST_TESTED} was frozen on all ${
                ATTACK_CASES.judged[ATTACK_CASES.judged.length - 1]
              }, so that row shows later versions closing breaks found earlier, not a contest on equal terms. 0.11, 0.12 and ${HELD_V} ran the cases on the same inputs, with no declarations, so the ${ATTACK_CASES.failedByAll} cases that need one fail for all three. With about a hundred labelled files, the share of pairs in order on unseen files is uncertain by about 10 points either way for every version.`}
            >
              <VersionTable caption={`Versions ${FIRST_V} to ${HELD_V} of the score on the same tests`} rows={EVERY_TEST} versions={HELD_VERSIONS} />
            </ChartCard>
          </div>
          </div>
);

export default PastVersions;
