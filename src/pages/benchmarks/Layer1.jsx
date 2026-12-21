import Section from '../../components/common/Section.jsx';
import { BAND_COLOR } from '../../components/benchmarks/bandColor.js';
import { LAYER1, RELEASE_PAGE } from '../../data/layerTests.js';
import { BOARD_PAIRS, BOARD_MARKS } from '../../data/readinessBoard.js';
import { ATTACK_CASES, HELDOUT9, STABILITY, HELDOUT7_PAIRS, HELDOUT8_PAIRS, HELDOUT_LATER, HELDOUT8_REGISTERED, HELDOUT8_REBUILT } from '../../data/versionTests.js';
import AttackGrid from '../../components/benchmarks/AttackGrid.jsx';
import { BOARD_VERSIONS } from '../../data/boardVersions.js';
import { MarkIntervals, SetLines, StabilityGrid } from '../../components/benchmarks/HeldoutCharts.jsx';
import VersionDots from '../../components/benchmarks/VersionDots.jsx';
import { NEW_TAB } from '../../utils/links.js';
import { LayerBand, ChartCard, BAND_LEGEND, More, Key, ScrollX } from './parts.jsx';
import { LAYERS } from './layers.js';
import { LAST_V, GOOD_AT_90, GOOD, DIRTY_UNDER_70, DIRTY, MISSES, PAIRS, PAIRS_HIGHER, PAIRS_LEVEL, PAIRS_LOWER, HELD_V, LABELLED, FIRST_V, DIRTY_ALL, LAST_TESTED, HELD_VERSIONS } from './boardData.js';
import { AgreementBars, MissTable, PairsChart, SIZED, SizeScatter } from './BoardCharts.jsx';
import { list, pct, span } from './format.js';
import { SET9_MARKS, SET9_SEEN, HELDOUT9_ROWS, HELDOUT9_INTERVAL_ROWS, EVERY_TEST } from './testData.jsx';
import { MOVERS, VersionRanks, VersionTable } from './VersionHistory.jsx';
import { RESEARCH } from './methodData.jsx';

const Layer1 = () => (
<>
      <LayerBand layer={LAYERS[0]} />

      <Section spacing="none" className="py-12 md:py-16" aria-labelledby={LAYERS[0].id}>
        <div className="space-y-6">
          <ChartCard
            id="chart-agreement"
            title="Known good against known dirty"
            note={`Every labelled dataset on the board under ${LAST_V}, split by band. The rules were tuned on these files, so this shows fit, not proof.`}
            shown={`${GOOD_AT_90} of ${GOOD.length} good at 90+, ${DIRTY_UNDER_70} of ${DIRTY.length} dirty under 70`}
            legend={BAND_LEGEND}
          >
            <AgreementBars />
            <More label={`Where the score disagreed (${MISSES.length})`}>
              <MissTable />
            </More>
          </ChartCard>

          <ChartCard
            id="chart-pairs"
            title="Same table, before and after cleaning"
            note={`${PAIRS.filter((p) => p.src === 'Raha').length} Raha and ${PAIRS.filter((p) => p.src === 'CleanML').length} CleanML pairs: one copy with known errors, one cleaned by the benchmark's authors. Clean higher in ${PAIRS_HIGHER} of ${PAIRS.length}, level in ${PAIRS_LEVEL.length}, lower in ${PAIRS_LOWER}.`}
            shown={`${PAIRS.length} pairs`}
            legend={
              <>
                <Key swatch={<span className="h-3 w-3 rounded-full border-[1.75px] border-ink-secondary" />}>Copy with errors</Key>
                <Key swatch={<span className={`h-3 w-3 rounded-full ${BAND_COLOR.ready.bg}`} />}>Cleaned copy, in its band&rsquo;s colour</Key>
              </>
            }
            footer={`A second set, not these pairs: in the release's research table, on the ${LAYER1.cleanml.counted} of ${LAYER1.cleanml.pairs} CleanML pairs with enough damage to count, the fall in score follows the share of cells the authors changed with a rank correlation of ${LAYER1.cleanml.rankCorrelation} (0.13: ${LAYER1.cleanml.before}). A cleaned copy can still score low: the authors fixed the errors they listed, and the score counts every problem it finds. Level pairs: ${list(
              PAIRS_LEVEL.map((p) => `${p.name} (${p.errors})`)
            )}. ${BOARD_PAIRS.length - PAIRS.length} more pairs, whose errors the benchmarks didn't label, aren't counted.`}
          >
            <PairsChart />
          </ChartCard>
        </div>
        <div className="mt-6">
          <ChartCard
            id="attacks-0-14"
            title="Attack cases"
            note={`Files built to raise a score they should not get; each break found becomes a case. ${LAST_V} on its suite, and earlier versions on the cases they ran.`}
            legend={
              <>
                <Key swatch={<span className={`h-3 w-3 rounded-[3px] ${BAND_COLOR.ready.bg}`} />}>Held</Key>
                <Key swatch={<span className={`h-3 w-3 rounded-[3px] border-[1.75px] ${BAND_COLOR.serious.border}`} />}>Missed</Key>
              </>
            }
            footer={`Property cases must hold for a version to ship: ${LAST_V} holds all ${LAYER1.attacks.propertyOf}, against ${LAYER1.attacks.before} for 0.13. The one design case missed is a label column chosen by name or position. The earlier columns are the ${ATTACK_CASES.judged[ATTACK_CASES.judged.length - 1]} must-pass cases written up to 0.11, counted where a version reports what the case checks; each case was written after a break was found in an earlier version, so later versions closing them is not a contest on equal terms.`}
          >
            <AttackGrid
              property={LAYER1.attacks.property}
              propertyOf={LAYER1.attacks.propertyOf}
              design={LAYER1.attacks.design}
              designOf={LAYER1.attacks.designOf}
              earlier={ATTACK_CASES.passed.map((passed, i) => ({ version: BOARD_VERSIONS[i].version, passed, judged: ATTACK_CASES.judged[i] }))}
            />
          </ChartCard>
        </div>
        <div className="mt-6">
          <ChartCard
            id="heldout-0-14"
            title="Held-out sets"
            note={`Files picked after a version was frozen and labelled before download. No held-out set has scored ${LAST_V} yet. Its rings here are development readings on sets 7 and 9, taken after those sets were seen, so they carry no claim; on set 9 it is level with ${HELD_V} on every mark. The dashed line is the mark a version needed; a point below it missed.`}
            legend={
              <>
                <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.ready.bg}`} />}>Frozen before the set</Key>
                <Key swatch={<span className={`h-2.5 w-2.5 rounded-full border-[1.75px] ${BAND_COLOR.ready.border}`} />}>Built after it was seen</Key>
                <Key swatch={<span className="h-3 w-0.5 bg-ink-muted" />}>95% interval</Key>
              </>
            }
            footer={`Set 9: ${HELDOUT9.good} known-good and ${HELDOUT9.dirty} known-dirty files, ${HELDOUT9.twins} copies with errors added and ${HELDOUT9.checks} automatic-check cases; intervals from 10,000 resamples of the datasets. Sets 7 and 8: good and dirty pairs in order on 28 files and on the 66 set 8 files that could be rebuilt unchanged. Samples: ${STABILITY.draws} draws of 100 to 10,000 rows from five datasets, held when in the full file's band and within 5 points. Every result, and sets 10 to 15, is in the past versions below.`}
          >
            <MarkIntervals marks={SET9_MARKS} versions={BOARD_VERSIONS.map((v) => v.version)} seen={SET9_SEEN} />
            <div className="mt-8 grid gap-8 border-t border-border pt-6 md:grid-cols-2 [&>*]:min-w-0">
              <figure>
                <figcaption className="text-body-sm font-medium text-ink">Sets 7 and 8: good and dirty pairs in order</figcaption>
                <SetLines
                  versions={BOARD_VERSIONS.map((v) => v.version)}
                  seen={SET9_SEEN}
                  series={[
                    { label: 'Set 7', values: [...HELDOUT7_PAIRS.map(parseFloat), LAYER1.heldout.set7GoodAboveDirtyPct] },
                    { label: 'Set 8', values: HELDOUT8_PAIRS.map(parseFloat) },
                  ]}
                />
              </figure>
              <StabilityGrid
                held={LAYER1.heldout.stabilityHeld}
                draws={LAYER1.heldout.stabilityDraws}
                version={LAST_V}
                earlier={STABILITY.held.map((held, i) => ({ version: BOARD_VERSIONS[i].version, held }))}
              />
            </div>
          </ChartCard>
        </div>
        <More label="More charts and the past versions' tests" className="mt-6 rounded-2xl border border-border p-5 md:p-6">
          <div className="space-y-6 pt-2">
        <ChartCard
          id="chart-dots"
          title="Every dataset under every version"
          note={`The board's ${LABELLED.length} labelled datasets, scored by each version from ${FIRST_V} to ${LAST_V}. Above each column, how often it put known-good above known-dirty.`}
          legend={
            <>
              <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.ready.bg}`} />}>Known good, left</Key>
              <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.serious.bg}`} />}>Known dirty, right</Key>
              <Key swatch={<span className="h-0 w-4 border-t border-dashed border-ink-muted" />}>70 and 90</Key>
            </>
          }
          footer={`Each file was labelled known good or known dirty before scoring. Within its half of a column a dot's sideways place only separates files with the same score. A file a version could not read has no dot in that column. ${FIRST_V} scored almost every file low; from 0.7 on, most known-good files sit at 90 or above.`}
        >
          <ScrollX end>
            <VersionDots versions={BOARD_VERSIONS} rows={LABELLED} />
          </ScrollX>
        </ChartCard>
          <ChartCard
            id="chart-versions"
            title="Rank by version"
            note={`The ${MOVERS.length} datasets whose rank moved most from ${FIRST_V} to ${LAST_V}. Point at a rank for its score.`}
            shown={`${MOVERS.length} of ${LABELLED.length} labelled datasets`}
            legend={
              <>
                <Key swatch={<span className={`h-0.5 w-4 rounded-full ${BAND_COLOR.ready.bg}`} />}>Known good</Key>
                <Key swatch={<span className={`h-0.5 w-4 rounded-full ${BAND_COLOR.serious.bg}`} />}>Known dirty</Key>
              </>
            }
            footer={`The ${MOVERS.length / 2} known-good and ${MOVERS.length / 2} known-dirty datasets whose rank moved most from ${
              BOARD_VERSIONS[0].version
            } to ${BOARD_VERSIONS[BOARD_VERSIONS.length - 1].version}, ranked among themselves; tied datasets share a rank. The percentages cover all ${
              BOARD_VERSIONS[0].good + BOARD_VERSIONS[0].dirty
            } labelled files: the ${BOARD_VERSIONS[0].good} known-good datasets, and ${BOARD_VERSIONS[0].dirty} known-dirty files made of the board's ${
              DIRTY_ALL.length
            } known-dirty datasets (${DIRTY_ALL.length - DIRTY.length} shown without a score) and the copy with errors from each of the ${
              BOARD_MARKS.pairs
            } research pairs. ${FIRST_V} was the score live before 0.10. Every version since was tuned on this corpus, so the climb from ${pct(
              BOARD_VERSIONS[0].goodAboveDirtyPct
            )} to ${pct(BOARD_VERSIONS[BOARD_VERSIONS.length - 1].goodAboveDirtyPct)} shows fit, not accuracy: on files none of them had seen, every version from ${FIRST_V} to ${LAST_TESTED} put the good file higher in ${span(
              HELDOUT9.goodAboveDirtyRange
            )} of pairs (held-out sets, below).`}
          >
            <VersionRanks />
          </ChartCard>
          <ChartCard
            id="chart-size"
            title="Readiness against size"
            note="One dot per labelled dataset with a confirmed row count. Known good should sit near the top, known dirty lower."
            shown={`${SIZED.length} datasets`}
            legend={
              <>
                <Key swatch={<span className="h-2.5 w-2.5 rounded-full bg-ink-secondary" />}>Known good</Key>
                <Key swatch={<span className="h-2.5 w-2.5 rounded-full border-[1.75px] border-ink-secondary" />}>Known dirty</Key>
                {BAND_LEGEND}
              </>
            }
          >
            <SizeScatter />
          </ChartCard>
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
          </div>
        </More>
        <p className="mt-4 text-body-sm text-ink-muted">
          <a className="underline underline-offset-2 hover:text-ink" href={RELEASE_PAGE} {...NEW_TAB}>
            The {LAST_V} release record
          </a>{' '}
          has every figure and how it was measured.
        </p>
      </Section>
</>
);

export default Layer1;
