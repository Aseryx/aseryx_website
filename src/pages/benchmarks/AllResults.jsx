import Section from '../../components/common/Section.jsx';
import { BRIDGE, DAMAGE_AGREEMENT, RANK_AGREEMENT, RELEASE_PAGE, SELECTION, TRAINING_SETS } from '../../data/layerTests.js';
import { signalPoints } from '../../components/benchmarks/signalReading.js';
import { NEW_TAB } from '../../utils/links.js';
import { Head, More, ScrollX } from './parts.jsx';
import { GAIN, GAIN1 } from './layers.js';
import { fmt } from './format.js';
import PastVersions from './PastVersions.jsx';

const NINE_B = TRAINING_SETS.find((t) => t.model === '9B').sets;
const BLANK = NINE_B.find((s) => s.damage === 'blank');
const DUPLICATED = NINE_B.find((s) => s.damage === 'dup');

const shown = (n) => (n == null ? 'none' : fmt(n));

const Table = ({ caption, heads, rows }) => (
  <ScrollX>
    <table className="w-full text-left text-body-sm">
      <caption className="pb-3 text-left text-body font-semibold text-ink">{caption}</caption>
      <thead>
        <tr className="border-b border-border">
          {heads.map((h) => (
            <Head key={h}>{h}</Head>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, ...cells]) => (
          <tr key={name} className="border-b border-border-light">
            <th scope="row" className="py-2 pr-4 font-normal text-ink">
              {name}
            </th>
            {cells.map((cell, i) => (
              <td key={heads[i + 1]} className="py-2 pr-4 tabular-nums text-ink-secondary">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </ScrollX>
);

const interval = ([v, low, high]) => `${GAIN(v)} (${GAIN(low)} to ${GAIN(high)})`;

const { wrongLabels, repeatedRows } = BRIDGE;

const AllResults = () => (
  <Section spacing="none" id="all-results" className="pb-12 md:pb-16" aria-label="All results">
    <More label="All results" className="border-y border-border py-4">
      <div className="space-y-10 pt-2">
        <p>
          The records are published in{' '}
          <a href={RELEASE_PAGE} {...NEW_TAB} className="rounded font-medium text-ink underline decoration-border underline-offset-4 hover:decoration-ink">
            aseryx_research
            <span className="sr-only"> (opens in new tab)</span>
          </a>
          .
        </p>

        <Table
          caption="Rank correlation with each model’s accuracy, over five training sets with mixed damage"
          heads={['Model', 'Readiness', 'Predictive signal']}
          rows={RANK_AGREEMENT.map((r) => [r.model, r.score, r.signal])}
        />

        <Table
          caption="Within one kind of damage: share of pairs each reading orders as a tree model does (50% is chance)"
          heads={['Damage', 'Readiness', 'Pairs', 'Predictive signal', 'Pairs']}
          rows={DAMAGE_AGREEMENT.map((r) => [r.damage, `${r.score.toFixed(1)}%`, shown(r.scorePairs), r.signal == null ? 'none' : `${r.signal.toFixed(1)}%`, shown(r.signalPairs)])}
        />

        <Table
          caption="Choosing five of ten training blocks: gain in macro AUC over a random five, with its 95% interval"
          heads={['Setting', 'Predictive signal', 'Readiness']}
          rows={[
            ...SELECTION.fb.groups.map((g) => [g.label, interval(g.signal), interval(g.readiness)]),
            ...SELECTION.fb.vsAll.map((v) => [v.label, interval(v.signal), '']),
          ]}
        />

        <div className="space-y-3">
          <p>
            Where wrong labels sit in one slice of a number column, predictive signal ordered damaged copies as the model did on 70.5% of pairs, weaker than for other wrong labels.
          </p>
          <p>
            In the first language model test each training item was used once: predictive signal’s half scored {SELECTION.llm.pooled.signal}% against {SELECTION.llm.pooled.random}% for a random half, a gap of {GAIN1(SELECTION.llm.pooled.gap[0])} points ({GAIN1(SELECTION.llm.pooled.gap[1])} to {GAIN1(SELECTION.llm.pooled.gap[2])}). Part of it came from fewer runs collapsing to one class. The test of choosing training rows for a language model covers two tables.
          </p>
          <p>
            On the damage in CleanML’s 12 tasks no pick beat a random one. The clean blocks themselves helped on only {SELECTION.phaseF.headroomPairs} of {SELECTION.phaseF.pairs} task and model pairs, so there was little for a pick to find.
          </p>
          <p>
            {wrongLabels.table} table, {wrongLabels.rows} rows: with {wrongLabels.steps[1].label} and {wrongLabels.steps[2].label} of the answers replaced, readiness stays at {wrongLabels.steps[2].readiness} and predictive signal goes from {signalPoints(wrongLabels.steps[0].signal * 1e6)} to {signalPoints(wrongLabels.steps[2].signal * 1e6)}. {repeatedRows.table}: {repeatedRows.notes} notes kept as {fmt(repeatedRows.rows)} rows take readiness from {repeatedRows.steps[0].readiness} to {repeatedRows.steps[1].readiness}, and predictive signal reads the same. Development readings, not a held-out test.
          </p>
          <p>
            Other damage, Qwen3.5-9B: with 30% blank cells, accuracy {BLANK.accuracy.toFixed(1)}% and predictive signal {signalPoints(BLANK.signal)}; with 30% duplicated rows, {DUPLICATED.accuracy.toFixed(1)}% and {signalPoints(DUPLICATED.signal)}. Corrected 2026-12-22: labels written in quotes had been marked wrong.
          </p>
        </div>

        <PastVersions />
      </div>
    </More>
  </Section>
);

export default AllResults;
