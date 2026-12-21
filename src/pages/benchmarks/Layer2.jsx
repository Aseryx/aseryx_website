import Section from '../../components/common/Section.jsx';
import { BAND_COLOR, SIGNAL_COLOR } from '../../components/benchmarks/bandColor.js';
import CleanPairs from '../../components/benchmarks/CleanPairs.jsx';
import WrongLabels from '../../components/benchmarks/WrongLabels.jsx';
import { signalPoints } from '../../components/benchmarks/signalReading.js';
import { RANK_AGREEMENT, DAMAGE_AGREEMENT, SEPARATION, TRAINING_SETS } from '../../data/layerTests.js';
import { RankDots, AgreementDots, SeparationBars } from '../../components/benchmarks/SignalCharts.jsx';
import { LayerBand, ChartCard, Key } from './parts.jsx';
import { LAYERS, RANK_17B } from './layers.js';
import { LAST_V } from './boardData.js';
import { fmt } from './format.js';

const NINE_B = TRAINING_SETS.find((t) => t.model === '9B').sets;
const BLANK = NINE_B.find((s) => s.damage === 'blank');
const DUPLICATED = NINE_B.find((s) => s.damage === 'dup');

const Layer2 = () => (
<>
      <LayerBand layer={LAYERS[1]} />

      <Section spacing="none" className="py-12 md:py-16" aria-labelledby={LAYERS[1].id}>
        <div className="space-y-6">
          <div className="lg:col-span-2">
            <ChartCard
              id="clean-pairs"
              title="Of two clean sets, the one with more predictive signal usually trains the better model"
              note="Each mark is a pair of clean training sets; the pick is the one with more signal. Tree model; model score is AUC, or macro F1 with three or more classes."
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
                  <p>220 pairs from 66 tables, registered before the run. Both sets of a pair score 90 or more on readiness and were scored on the same test rows. Up is the pick’s model score minus the other’s, on a square-root scale. A pair with no call has no pick, so a hash of its name says which set is taken from which.</p>
                  <p className="mt-3">Predictive signal made a call on 194 pairs, 88.2%, and was right on 182, 93.8% (95% interval 89.0 to 97.9). One pair reads 0 on both sets, as both are below chance; the report calls it on the underlying AUC and counts it as picked wrong. By how the two sets differ: columns removed, 96.7% right on 167 pairs (93.8 to 99.3); values made less detailed, 100% on 35; a slice of the table, 46.2% on 18 (6.2 to 87.5). For a linear model the whole share is 87.0% (79.8 to 93.4).</p>
                </>
              }
            >
              <CleanPairs />
              <p className="mt-4 text-body-sm text-ink">Where one set is a slice of the table it called 13 of 18 pairs and picked 6 right: too few to say.</p>
            </ChartCard>
          </div>

          <div className="lg:col-span-2">
            <ChartCard
              id="signal-wrong-labels"
              title="Wrong labels lower the model’s accuracy, and predictive signal falls with it"
              note="Two language models fine-tuned on the same 29 tables. At 80% wrong labels the signal reads higher than at 60%."
              footer={
                <>
                  <p>From the 0.14 confirmation run of 8 December 2026: mean row accuracy on each training set, and the same sets appraised. No intervals. The clean sets and wrong labels at 30% (both models), 60% and 80% (1.7B) ran on two seeds, the other sets on one.</p>
                  <p className="mt-3">Other damage, 9B model: with 30% blank cells, accuracy {BLANK.accuracy.toFixed(1)}% and signal {signalPoints(BLANK.signal)}; with 30% duplicated rows, {DUPLICATED.accuracy.toFixed(1)}% and {signalPoints(DUPLICATED.signal)}.</p>
                </>
              }
            >
              <WrongLabels />
            </ChartCard>
          </div>

          <ChartCard
            id="signal-rank"
            title="Predictive signal orders the 9B model's training sets as the model does; readiness does not"
            note={`Spearman rank correlation with each model's mean accuracy over its five training sets, damages mixed. The 1.7B model: predictive signal ${RANK_17B.signal}, readiness ${RANK_17B.score}. Readiness ranks the 9B's blank and duplicated sets lowest, though the model learns more from them than from 30% wrong labels.`}
            legend={
              <>
                <Key swatch={<span className="h-2.5 w-2.5 rounded-full bg-ink-secondary" />}>Readiness</Key>
                <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.ready.bg}`} />}>Predictive signal</Key>
              </>
            }
            footer="Spearman rank correlation from B9 of the 0.14 confirmation, on 0.14. Five sets per model, so one swapped pair moves it a long way, and a random order reaches 0.9 or better about 1 time in 24 (5 of the 120 orders). On 0.13 predictive signal read 0.9 on the 9B too."
          >
            <RankDots rows={RANK_AGREEMENT.map((r) => ({ ...r, model: `${r.model} model` }))} />
          </ChartCard>

          <ChartCard
            id="signal-harm"
            title="Within one kind of damage, readiness orders pairs more often than predictive signal"
            note="Two copies of one table, each with one kind of damage. Share of pairs each reading orders as a tree model trained on each copy does; 50% is chance. A pair is graded only when the two copies have different accuracy and the reading orders them; tied pairs are left out, so each reading is graded on its own pairs."
            legend={
              <>
                <Key swatch={<span className="h-2.5 w-2.5 rounded-full bg-ink-secondary" />}>Readiness</Key>
                <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.ready.bg}`} />}>Predictive signal</Key>
              </>
            }
            footer={`Predictive signal is how well the other columns predict the label. The tree model, risk arm, from the ${LAST_V} release record, which has the linear model and every reading. Duplicated rows give predictive signal nothing to order.`}
          >
            <AgreementDots rows={DAMAGE_AGREEMENT} />
          </ChartCard>

          <div className="lg:col-span-2">
            <ChartCard
              id="signal-separation"
              title="One column predicts the label"
              note={`A column that separates the labels almost perfectly is flagged: ${SEPARATION.planted.flagged} of ${SEPARATION.planted.of} planted copies of the label, ${SEPARATION.clean.flagged} of ${SEPARATION.clean.of} clean tables and ${SEPARATION.realFiles.flagged} of ${fmt(SEPARATION.realFiles.of)} real files.`}
              footer={
                <>
                  <p>
                    A copy of the label was planted as a number column and as a text column in {SEPARATION.planted.of} tables; it flagged {SEPARATION.planted.flagged} of
                    {SEPARATION.planted.of} for each copy and missed three whose smallest class has one row. The same tables clean,{' '}
                    {fmt(SEPARATION.realFiles.of)} real files and both sides of {SEPARATION.pairSides.of / 2} CleanML pairs show how often it fires without a planted copy.
                  </p>
                  <p className="mt-3">
                    The {SEPARATION.realFiles.flagged} real files it flagged, with the column that separates the labels. Tracing them, {SEPARATION.traceKinds.key} are a key or an
                    order that tracks the label, {SEPARATION.traceKinds.faultyLabel} a faulty saved label and {SEPARATION.traceKinds.feature} a real strong feature. The flag says what was
                    measured, one column alone separates the labels; it cannot tell a key from a copy.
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
              <SeparationBars {...SEPARATION} />
            </ChartCard>
          </div>
        </div>
      </Section>
</>
);

export default Layer2;
