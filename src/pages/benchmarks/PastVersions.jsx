import { ATTACK_CASES, HELDOUT9, STABILITY, HELDOUT_LATER, HELDOUT8_REGISTERED, HELDOUT8_REBUILT } from '../../data/versionTests.js';
import { ChartCard } from './parts.jsx';
import { HELD_V, FIRST_V, LAST_TESTED, HELD_VERSIONS } from './boardData.js';
import { HELDOUT9_ROWS, HELDOUT9_INTERVAL_ROWS, EVERY_TEST } from './testData.jsx';
import { VersionTable } from './VersionHistory.jsx';
import { RESEARCH } from './methodData.jsx';
import { list, pct, span } from './format.js';

/** The held-out sets and version comparisons in full. */
const PastVersions = () => (
          <div id="past-versions" className="space-y-6 pt-2">
            <p>
              Held-out sets were picked after the versions they test were frozen and labelled before download. Set 9 tests{' '}
              {FIRST_V} to {LAST_TESTED}; sets 10 to 15 test {LAST_TESTED}, 0.12 and {HELD_V}.
            </p>
        <ChartCard
            id="heldout9"
            title={`Held-out set 9: ${FIRST_V} to ${HELD_V} on the same files`}
            note={`${HELDOUT9.good} known-good, ${HELDOUT9.dirty} known-dirty and ${HELDOUT9.usable} usable real exports (usable files have only small documented defects, are expected to score 70 to 89 and sit outside the marks), ${HELDOUT9.twins} copies of clean files with errors added and ${HELDOUT9.checks} automatic-check cases, picked after ${FIRST_V} to ${LAST_TESTED} were frozen, labelled before download and scored once by each. 0.12 and ${HELD_V} were scored once on the same frozen copies; they were built after the set had been seen, so for them it shows fit. A file a version cannot read meets no mark. Figures in bold met the mark.`}
            shown={`${HELD_VERSIONS.length} versions`}
            footer={`No version met all five marks. Every version from 0.7 puts good files at 90 or more where ${FIRST_V} puts none. ${LAST_TESTED} keeps more dirty files under 70 than any version from 0.7, clearly more than 0.7, 0.9 and 0.10; ${FIRST_V} keeps ${
              HELDOUT9.marks[1].values[0]
            }, because it scores almost every file low. On ranking good above dirty no version from ${FIRST_V} to ${LAST_TESTED} is clearly ahead of ${FIRST_V}: they range from ${span(
              HELDOUT9.goodAboveDirtyRange
            )}, with a margin of about 10 points either way, and the one clear difference is 0.10 and ${LAST_TESTED} ahead of 0.9. Only ${LAST_TESTED} and later have automatic checks, so only they can meet that mark. 0.12 and ${HELD_V}, built after the set was seen, put the good file higher in ${HELDOUT9.marks[2].values[6]} and ${HELDOUT9.marks[2].values[7]} of pairs.`}
          >
            <VersionTable caption={`Versions ${FIRST_V} to ${HELD_V} of the score on held-out set 9`} rows={HELDOUT9_ROWS} versions={HELD_VERSIONS} />
          </ChartCard>
          <div className="mt-6">
            <ChartCard
              id="intervals"
              title="Held-out set 9: how sure each figure is"
              note="The same marks as shares, each with the range its 95% interval covers. A difference between two versions is clear only when the interval of that difference leaves out zero."
              shown={`${HELD_VERSIONS.length} versions`}
              footer={`The intervals come from drawing the datasets again 10,000 times, a copy with errors added staying with its original. The clear differences: every version from 0.7 puts more good files at 90 than ${FIRST_V}, and 0.8 fewer than 0.7. ${FIRST_V} keeps more dirty files under 70 than 0.7 to 0.10, 0.9 fewer than 0.8, and ${LAST_TESTED} more than 0.7, 0.9 and 0.10. 0.10 and ${LAST_TESTED} rank good above dirty higher than 0.9. 0.10 and ${LAST_TESTED} keep more clean originals at or above their copies than 0.8 and 0.9, and ${FIRST_V} more than 0.8. No other difference among ${FIRST_V} to ${LAST_TESTED} is clear, and that includes each of them against ${FIRST_V} on ranking good above dirty. 0.12 and ${HELD_V}, built after the set was seen: ${HELD_V} ranks good above dirty higher than ${LAST_TESTED} and 0.12 and puts more good files at 90, and keeps fewer dirty files under 70.`}
            >
              <VersionTable caption={`Versions ${FIRST_V} to ${HELD_V} of the score on held-out set 9, with 95% intervals`} rows={HELDOUT9_INTERVAL_ROWS} versions={HELD_VERSIONS} />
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
                labelled before download and scored once on 0.11 and 0.10. 0.11 met three of its five marks: all 23 dirty files
                scored under 70, no copy with errors added outscored its original, and all 10 automatic-check cases found what
                was written down. It missed two: 9 of 32 good files scored 90 or more (26 needed), and good files ranked above
                dirty ones in {pct(HELDOUT8_REGISTERED.goodAboveDirtyPct)} of pairs (90% needed; 95% interval{' '}
                {span(HELDOUT8_REGISTERED.goodAboveDirtyInterval)}). 0.10 missed the same two. Most good files lost points for blanks that
                are blank by design, such as optional fields and footnote columns, and for letters in ID and code columns.
              </p>
              <p className="mt-3 text-body text-ink-secondary">
                0.6 to 0.9, frozen before set 8 existed, were scored later on the {HELDOUT8_REBUILT.files} files that could be
                rebuilt unchanged. They put the good file higher in {span(HELDOUT8_REBUILT.goodAboveDirtyPct.slice(0, 4))} of
                pairs, against {list(HELDOUT8_REBUILT.goodAboveDirtyPct.slice(4).map(pct))} for 0.10 and 0.11. Their reader opens
                fewer formats: with the 7 files it could not open converted to plain CSV, 0.7 to 0.9 reach{' '}
                {span(HELDOUT8_REBUILT.goodAboveDirtyPctConverted.slice(1, 4))}.
              </p>
              <p className="mt-3 text-body text-ink-secondary">
                With 95% intervals, 0.6 to 0.9 cover {span(HELDOUT8_REBUILT.goodAboveDirtyInterval.slice(0, 4).flat())} and 0.10
                and 0.11 cover {span(HELDOUT8_REBUILT.goodAboveDirtyInterval.slice(4).flat())}. 0.10
                and 0.11 rank good above dirty clearly better than 0.7 to 0.9 on these {HELDOUT8_REBUILT.files} files, but on the{' '}
                {HELDOUT8_REBUILT.readByAll} files every version can open that gap is no longer clear: most of it comes from opening
                more formats.
              </p>
            </li>

          </ul>
        <div className="mt-6">
            <ChartCard
              id="chart-every-test"
              title={`${FIRST_V} to ${HELD_V} on the same tests`}
              note={`The same files for every version. From 0.8 to ${LAST_TESTED} each version passes more attack cases than the one before, and every version since ${FIRST_V} holds its score better on smaller samples; on set 9, none of ${FIRST_V} to ${LAST_TESTED} ranks good above dirty clearly better than ${FIRST_V}. 0.12 and ${HELD_V} score from the data alone and pass ${ATTACK_CASES.passed[6]} and ${ATTACK_CASES.passed[7]} of the same attack cases; ${HELD_V} keeps ${STABILITY.held[7]} of the ${STABILITY.draws} samples.`}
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
