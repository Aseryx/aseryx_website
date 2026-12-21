import Section from '../../components/common/Section.jsx';
import { BAND_COLOR } from '../../components/benchmarks/bandColor.js';
import { TRAINING_SETS, RANK_AGREEMENT, SIGNAL_BANDS, DAMAGE_AGREEMENT, SEPARATION } from '../../data/layerTests.js';
import { DamageChart, RankDots, AgreementDots, SeparationBars } from '../../components/benchmarks/SignalCharts.jsx';
import { LayerBand, ChartCard, Key } from './parts.jsx';
import { LAYERS, RANK_17B } from './layers.js';
import { LAST_V } from './boardData.js';
import { fmt } from './format.js';

const Layer2 = () => (
<>
      <LayerBand layer={LAYERS[1]} />

      <Section spacing="none" className="py-12 md:py-16" aria-labelledby={LAYERS[1].id}>
        <div className="mb-6">
          <ChartCard
            id="signal-points-lost"
            title="What damage costs a model, and what predictive signal sees"
            note="Language models fine-tuned on the same 29 tables, clean and damaged. Above, mean accuracy; below, the training set's mean predictive signal. Across, the share of rows damaged: 0 to 80% for the 1.7B, 0 to 30% for the 9B."
            legend={
              <>
                <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.serious.bg}`} />}>Accuracy, wrong labels</Key>
                <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.ready.bg}`} />}>Predictive signal, wrong labels</Key>
                <Key swatch={<span className="h-2.5 w-2.5 rounded-[2px] border-[1.75px] border-ink-secondary" />}>Blank cells, another damage</Key>
                <Key swatch={<span className="h-2.5 w-2.5 rotate-45 border-[1.75px] border-ink-secondary" />}>Duplicated rows, another damage</Key>
              </>
            }
            footer="From the 0.14 confirmation, B9 (8 December 2026): mean row accuracy on each set, and the sets appraised by 0.14. The clean sets and wrong labels at 30% (both models), 60% and 80% (1.7B) ran on two seeds, the other sets on one, so there are no intervals. Blank cells and duplicated rows are other damages, each at 30% of rows, drawn at 30% and not joined to the wrong-label line. Predictive signal falls as wrong labels rise, with one swap: the 1.7B's 80% set reads above its 60% set (0.619 against 0.547). The run report records the swap without a cause. More damage types and rates are pending the training study."
          >
            <div className="grid gap-8 md:grid-cols-2 [&>*]:min-w-0">
              {TRAINING_SETS.map((m) => (
                <DamageChart key={m.model} model={m.model} sets={m.sets} />
              ))}
            </div>
          </ChartCard>
        </div>
        <div className="space-y-6">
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
            footer={`Predictive signal is how well the other columns predict the label, as an AUC: strong at ${(SIGNAL_BANDS.strong / 1e6).toFixed(3)} or more, moderate at ${(SIGNAL_BANDS.moderate / 1e6).toFixed(3)}. The tree model, risk arm, from the ${LAST_V} release record, which has the linear model and every reading. Duplicated rows give predictive signal nothing to order.`}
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
