import Section from '../../components/common/Section.jsx';
import { BAND_COLOR } from '../../components/benchmarks/bandColor.js';
import { LAYER1, RELEASE_PAGE } from '../../data/layerTests.js';
import { BOARD_PAIRS, BOARD_MARKS } from '../../data/readinessBoard.js';
import { ATTACK_CASES, HELDOUT9, HELDOUT_LATER } from '../../data/versionTests.js';
import HELDOUT_FILES from '../../data/heldoutFiles.js';
import AttackGrid from '../../components/benchmarks/AttackGrid.jsx';
import { BOARD_VERSIONS } from '../../data/boardVersions.js';
import VersionDots from '../../components/benchmarks/VersionDots.jsx';
import { NEW_TAB } from '../../utils/links.js';
import { LayerBand, ChartCard, BAND_LEGEND, More, Key, ScrollX } from './parts.jsx';
import { LAYERS } from './layers.js';
import { LAST_V, GOOD_AT_90, GOOD, DIRTY_UNDER_70, DIRTY, MISSES, PAIRS, PAIRS_HIGHER, PAIRS_LEVEL, PAIRS_LOWER, LABELLED, FIRST_V, DIRTY_ALL, LAST_TESTED } from './boardData.js';
import { AgreementBars, MissTable, PairsChart, SIZED, SizeScatter } from './BoardCharts.jsx';
import { list, pct, span } from './format.js';
import { MOVERS, VersionRanks } from './VersionHistory.jsx';

const HELDOUT_COLUMNS = HELDOUT_FILES.map((s) => ({ version: s.version, stage: `set ${s.set}, ${s.good + s.dirty} files`, goodAboveDirtyPct: s.share }));

const HELDOUT_ROWS = HELDOUT_FILES.flatMap((s, column) =>
  s.files.map(([id, name, group, score]) => ({ key: `${s.set}-${id}`, name, group, history: HELDOUT_FILES.map((_, i) => (i === column ? score : null)) })),
);

/** The scored sets from 10 on that the chart leaves out, each with its share under the later version. */
const HELDOUT_NOT_SHOWN = HELDOUT_LATER.filter((h) => h.pct && !HELDOUT_FILES.some((s) => s.set === h.set)).map((h) => `${h.set} (${pct(h.pct[1])})`);

const Layer1 = () => (
<>
      <LayerBand layer={LAYERS[0]} />

      <Section spacing="none" className="py-12 md:py-16" aria-labelledby={LAYERS[0].id}>
        <div className="space-y-6">
          <ChartCard
            id="chart-pairs"
            title="Cleaning a table usually raises its readiness"
            note={`${PAIRS.length} public tables, each cleaned by the benchmark's authors. Higher in ${PAIRS_HIGHER}, level in ${PAIRS_LEVEL.length}, lower in ${PAIRS_LOWER}.`}
            shown={`${PAIRS.length} pairs`}
            legend={
              <>
                <Key swatch={<span className="h-3 w-3 rounded-full border-[1.75px] border-ink-secondary" />}>Copy with errors</Key>
                <Key swatch={<span className={`h-3 w-3 rounded-full ${BAND_COLOR.ready.bg}`} />}>Cleaned copy, coloured by readiness</Key>
              </>
            }
            footer={`${PAIRS.filter((p) => p.src === 'Raha').length} pairs are from Raha and ${PAIRS.filter((p) => p.src === 'CleanML').length} from CleanML. A second set, not these pairs: in the release's research table, on the ${LAYER1.cleanml.counted} of ${LAYER1.cleanml.pairs} CleanML pairs with enough damage to count, the fall in readiness follows the share of cells the authors changed with a rank correlation of ${LAYER1.cleanml.rankCorrelation} (0.13: ${LAYER1.cleanml.before}). That table reads only the training part of each pair, 70% of the rows after a cap of 10,000; this chart reads whole files. A cleaned copy can still score low: the authors fixed the errors they listed, and readiness counts every problem it finds. Level pairs: ${list(
              PAIRS_LEVEL.map((p) => `${p.name} (${p.errors})`)
            )}. ${BOARD_PAIRS.length - PAIRS.length} more pairs, whose errors the benchmarks didn't label, aren't counted.`}
          >
            <PairsChart />
          </ChartCard>
          <ChartCard
            id="chart-dots"
            title="Every dataset under every version"
            note={`${LABELLED.length} public datasets, each labelled good or dirty before scoring. Above each column, how often that version put good above dirty. The rules were tuned on these files.`}
            legend={
              <>
                <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.ready.bg}`} />}>Known good, left</Key>
                <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.serious.bg}`} />}>Known dirty, right</Key>
                <Key swatch={<span className="h-0 w-4 border-t border-dashed border-ink-muted" />}>70 and 90</Key>
              </>
            }
            footer={`Each file was labelled known good or known dirty before scoring. Within its half of a column a dot's sideways place only separates files with the same readiness. A file a version could not read has no dot in that column. ${FIRST_V} scored almost every file low; from 0.7 on, most known-good files sit at 90 or above. The history uses the label the engine detected; for Superstore marketing readiness elsewhere on this page is at the label its publisher names.`}
          >
            <ScrollX end>
              <VersionDots
                versions={BOARD_VERSIONS}
                rows={LABELLED}
                label={`Readiness of ${LABELLED.length} labelled datasets under each version from ${FIRST_V} to ${LAST_V}, known good against known dirty`}
                hint="Point at a dot to follow one dataset across the versions."
                describe={(r) => BOARD_VERSIONS.map((v, i) => `${v.version} ${r.history[i] ?? 'unread'}`).join(', ')}
              />
            </ScrollX>
          </ChartCard>
          <ChartCard
            id="chart-agreement"
            title="Known good against known dirty"
            note={`Every labelled dataset on the board under ${LAST_V}, by readiness. The rules were tuned on these files, so this shows fit, not proof.`}
            shown={`${GOOD_AT_90} of ${GOOD.length} good at 90+, ${DIRTY_UNDER_70} of ${DIRTY.length} dirty under 70`}
            legend={BAND_LEGEND}
          >
            <AgreementBars />
            <More label={`Where readiness disagreed (${MISSES.length})`}>
              <MissTable />
            </More>
          </ChartCard>
          <ChartCard
            id="attacks-0-14"
            title="Files built to trick readiness"
            note="Each way we found to raise readiness unfairly becomes a test for later versions."
            legend={
              <>
                <Key swatch={<span className={`h-3 w-3 rounded-[3px] ${BAND_COLOR.ready.bg}`} />}>Held</Key>
                <Key swatch={<span className={`h-3 w-3 rounded-[3px] border-[1.75px] ${BAND_COLOR.serious.border}`} />}>Missed</Key>
              </>
            }
            footer={`${LAST_V} is shown on its own suite, and earlier versions on the cases they ran. Property cases must hold for a version to ship: ${LAST_V} holds all ${LAYER1.attacks.propertyOf}, against ${LAYER1.attacks.before} for 0.13. One design case is missed. The earlier columns are the ${ATTACK_CASES.judged[ATTACK_CASES.judged.length - 1]} must-pass cases written up to 0.11, counted where a version reports what the case checks; each case was written after a break was found in an earlier version, so later versions closing them is not a contest on equal terms.`}
          >
            <AttackGrid
              property={LAYER1.attacks.property}
              propertyOf={LAYER1.attacks.propertyOf}
              design={LAYER1.attacks.design}
              designOf={LAYER1.attacks.designOf}
              earlier={ATTACK_CASES.passed.map((passed, i) => ({ version: BOARD_VERSIONS[i].version, passed, judged: ATTACK_CASES.judged[i] }))}
            />
          </ChartCard>
          <ChartCard
            id="heldout-0-14"
            title="On new files, readiness is not shown to tell good from dirty"
            note="Files picked after each version was frozen, labelled before download. Earlier sets needed 90%."
            legend={
              <>
                <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.ready.bg}`} />}>Known good, left</Key>
                <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.serious.bg}`} />}>Known dirty, right</Key>
                <Key swatch={<span className="h-0 w-4 border-t border-dashed border-ink-muted" />}>70 and 90</Key>
              </>
            }
            footer={`Above each column, how often the version put a good file above a dirty one; 50% is chance. 95% intervals: set 10, 45.8 to 70.4; set 12, 46.0 to 71.8; set 13, 37.5 to 77.2. Each set was scored once. Sets ${list(HELDOUT_NOT_SHOWN)} are under All results. No new set has scored ${LAST_V}.`}
          >
            <ScrollX>
              <VersionDots
                versions={HELDOUT_COLUMNS}
                rows={HELDOUT_ROWS}
                label={`Readiness of the files of held-out sets ${HELDOUT_FILES.map((s) => s.set).join(', ')}, known good against known dirty`}
                hint="Point at a dot to see its file."
                describe={(r) => `scored ${r.history.find((score) => score != null)}`}
              />
            </ScrollX>
          </ChartCard>
          <More label="More readiness charts: known good against known dirty by rank, readiness against size" className="rounded-2xl border border-border bg-card p-5">
            <div className="space-y-6">
              <ChartCard
                id="chart-versions"
                title="Readiness rank of known-good and known-dirty datasets"
                note={`The ${MOVERS.length} datasets whose rank moved most from ${FIRST_V} to ${LAST_V}. Point at a rank for its readiness.`}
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
                } known-dirty datasets (${DIRTY_ALL.length - DIRTY.length} shown without a readiness figure) and the copy with errors from each of the ${
                  BOARD_MARKS.pairs
                } research pairs. ${FIRST_V} was the version live before 0.10. Every version since was tuned on this corpus, so the climb from ${pct(
                  BOARD_VERSIONS[0].goodAboveDirtyPct
                )} to ${pct(BOARD_VERSIONS[BOARD_VERSIONS.length - 1].goodAboveDirtyPct)} shows fit, not accuracy: on files none of them had seen, every version from ${FIRST_V} to ${LAST_TESTED} put the good file higher in ${span(
                  HELDOUT9.goodAboveDirtyRange
                )} of pairs (held-out set 9, under All results).`}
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
            </div>
          </More>
        </div>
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
