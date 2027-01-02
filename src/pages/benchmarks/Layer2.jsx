import Section from '../../components/common/Section.jsx';
import { BAND_COLOR, SIGNAL_COLOR } from '../../components/benchmarks/bandColor.js';
import PAIRS from '../../data/cleanPairs.js';
import CleanPairs from '../../components/benchmarks/CleanPairs.jsx';
import WrongLabels from '../../components/benchmarks/WrongLabels.jsx';
import PointScale from '../../components/benchmarks/PointScale.jsx';
import CopyMarks from '../../components/benchmarks/CopyMarks.jsx';
import { SEPARATION, SELECTION } from '../../data/layerTests.js';
import { LayerBand, ChartCard, Key } from './parts.jsx';
import { LAYERS, GAIN1 } from './layers.js';
import { fmt } from './format.js';

// Pairs of clean sets where predictive signal made a call, and those where its pick trained the better model
const CALLED = PAIRS.filter(([, , lead]) => lead !== null);
const RIGHT = CALLED.filter(([, , , gain]) => gain > 0);

const PICK_TESTS = [
  { label: 'Qwen3.5-2B', test: SELECTION.llm2 },
  { label: 'Qwen3.5-4B', test: SELECTION.llm4b, unreleased: true },
];

const pickRows = ({ pooled }) => [
  { name: 'A random half', value: pooled.random },
  { name: 'Predictive signal’s half', value: pooled.signal, picked: true },
  { name: 'All the data', value: pooled.all },
];

const gapText = ([v, low, high]) => `${GAIN1(v)} points (95% interval ${GAIN1(low)} to ${GAIN1(high)})`;

const Layer2 = () => (
  <>
    <LayerBand layer={LAYERS[1]} />

    <Section spacing="none" className="py-12 md:py-16" aria-labelledby={LAYERS[1].id}>
      <div className="space-y-6">
        <ChartCard
          id="clean-pairs"
          title="Of two clean sets, the one with more predictive signal usually trains the better model"
          note={`Right on ${RIGHT.length} of the ${CALLED.length} pairs it called, ${((100 * RIGHT.length) / CALLED.length).toFixed(1)}%. Each mark is one pair. Research release to follow.`}
          legend={
            <>
              <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${SIGNAL_COLOR.bg}`} />}>Picked the better set</Key>
              <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.serious.bg}`} />}>Picked the worse set</Key>
              <Key swatch={<span className="h-2.5 w-2.5 rounded-full border-2 border-ink-muted" />}>No call</Key>
              <Key swatch={<span className="h-2 w-2 rotate-45 border border-ink-secondary" />}>One set is a slice of the table</Key>
            </>
          }
          footer={
            <>
              <p>220 pairs from 66 tables, registered before the run. The pick is the set with more signal. Tree model; model score is AUC, or macro F1 with three or more classes. Both readings were taken on the training sets themselves, of at most 7,000 rows, not on whole tables. Both sets of a pair score 90 or more on readiness and were scored on the same test rows. Up is the pick’s model score minus the other’s, on a square-root scale. A pair with no call has no pick, so a hash of its name says which set is taken from which.</p>
              <p className="mt-3">Predictive signal made a call on 194 pairs, 88.2%, and was right on 182, 93.8% (95% interval 89.0 to 97.9). One pair reads 0 on both sets, as both are below chance; the report calls it on the underlying AUC and counts it as picked wrong. By how the two sets differ: columns removed, 96.7% right on 167 pairs (93.8 to 99.3); values made less detailed, 100% on 35; a slice of the table, 46.2% on 18 (6.2 to 87.5). For a linear model the whole share is 87.0% (79.8 to 93.4).</p>
            </>
          }
        >
          <CleanPairs />
        </ChartCard>

        <ChartCard
          id="signal-wrong-labels"
          title="Wrong labels lower the model’s accuracy, and predictive signal falls with it"
          note="Two language models trained on the same 29 tables. At 80% wrong labels the signal reads higher than at 60%."
          footer="From the 0.14 confirmation run of 8 December 2026: mean row accuracy on each training set, and the same sets assessed. No intervals. The clean sets and wrong labels at 30% (both models), 60% and 80% (1.7B) ran on two seeds, the other sets on one. Predictive signal was read from each training set itself. Corrected 2026-12-22: labels written in quotes had been marked wrong."
        >
          <WrongLabels />
        </ChartCard>

        <ChartCard
          id="selection-llm"
          title="Training on the half predictive signal picks beat a random half"
          note="Half of the pool’s blocks had 30% of labels wrong. Accuracy on 600 test questions from two tables; the scale does not start at zero."
          footer={
            <>
              {PICK_TESTS.map(({ label, test, unreleased }) => (
                <p key={label} className="mb-3">
                  {label}: predictive signal’s half against a random half, {gapText(test.gap)}; against all the data, {gapText(test.vsAll)}.{unreleased && ' Research release to follow.'}
                </p>
              ))}
              <p>
                The half is {fmt(SELECTION.llm2.half.rows)} rows against {fmt(SELECTION.llm2.all.rows)} for all the data. Two tables, three block seeds and two training seeds, each training item repeated three times. A random half holds two or three damaged blocks of its five, about 17% wrong labels on average, so the comparison is clean data against about 17% damage.
              </p>
              <p className="mt-3">
                Qwen3.5-4B ran on the same pools. {SELECTION.llm4b.collapsed} of its {SELECTION.llm4b.of} runs, both on one random half, answered one class for almost every question; they are counted. The training recipe was chosen on the 2B.
              </p>
            </>
          }
        >
          <PointScale groups={PICK_TESTS.map(({ label, test }) => ({ label, rows: pickRows(test) }))} />
        </ChartCard>

        <ChartCard
          id="signal-separation"
          title="A planted copy of the label is flagged, and a clean table is not"
          note="Predictive signal comes with a flag when one column alone separates the labels."
          footer={
            <>
              <p>
                A copy of the label was planted as a number column and as a text column in {SEPARATION.planted.of} tables; {SEPARATION.planted.flagged} were flagged for each copy, and the three missed have a smallest class of one row. The flag also stayed off on both sides of {SEPARATION.pairSides.of / 2} CleanML pairs, and fired on {SEPARATION.realFiles.flagged} of {fmt(SEPARATION.realFiles.of)} real files. Predictive signal reads at most 20,000 rows of a file.
              </p>
              <p className="mt-3">
                Tracing those, {SEPARATION.traceKinds.key} are a key or an order that tracks the label, {SEPARATION.traceKinds.faultyLabel} a faulty saved label and {SEPARATION.traceKinds.feature} a real strong feature. The flag cannot tell a key from a copy.
              </p>
              <ul className="mt-3 grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
                {SEPARATION.flaggedFiles.map(([file, column]) => (
                  <li key={file} className="min-w-0 break-words">
                    <span className="text-ink">{file}</span> <span className="text-ink-muted">{column}</span>
                  </li>
                ))}
              </ul>
            </>
          }
        >
          <CopyMarks planted={SEPARATION.planted} clean={SEPARATION.clean} />
        </ChartCard>
      </div>
    </Section>
  </>
);

export default Layer2;
