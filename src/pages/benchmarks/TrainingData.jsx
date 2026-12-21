import Section from '../../components/common/Section.jsx';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import { SELECTION } from '../../data/layerTests.js';
import { BAND_COLOR } from '../../components/benchmarks/bandColor.js';
import { GainRows, HeadroomStrip } from '../../components/benchmarks/SelectionCharts.jsx';
import { ChartCard, Key, More } from './parts.jsx';
import { GAIN, GAIN_ROWS, VS_ALL_ROWS, GAIN1, LLM_ROWS, PHASE_F_TOP } from './layers.js';
import { fmt } from './format.js';

const TrainingData = () => (
      <Section spacing="none" id="training-data" className="pb-12 md:pb-16" aria-labelledby="training-data-title">
        <SectionHeader
          id="training-data-title"
          title="Predictive signal picks the cleaner half of a training set"
          lede="Take ten blocks of training rows, half of them with wrong labels. Keep the five a reading ranks highest, train a model on them, and compare it with a model trained on five random blocks."
        />
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="lg:col-span-2">
            <ChartCard
              id="selection-gain"
              title="The five blocks predictive signal picks beat five random blocks; the blocks readiness picks gain little"
              note={`Predictive signal picked no wrong-label block in ${SELECTION.fb.pools} of ${SELECTION.fb.pools} pools. Gain over a random pick, in macro AUC on clean test rows. Half the data, picked by predictive signal, also beat all ten blocks at 30%.`}
              legend={
                <>
                  <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.ready.bg}`} />}>Predictive signal, interval above 0</Key>
                  <Key swatch={<span className="h-2.5 w-2.5 rounded-full bg-ink-secondary" />}>Readiness, interval above 0</Key>
                  <Key swatch={<span className="h-2.5 w-2.5 rounded-full border-2 border-ink-secondary" />}>Interval includes 0</Key>
                  <Key swatch={<span className="h-3 w-0.5 bg-ink-muted" />}>95% interval</Key>
                </>
              }
              footer={
                <>
                  <p>
                    Phase F-b: four tables (1486_nomao, adult_census, bank_marketing, hotel_reservations), five block seeds each, a pool of ten blocks of 700 rows per seed, half with{' '}
                    30% of labels flipped, and again at 15%; a gradient-boosted tree and a logistic regression, scored on 3,000 clean test rows. Intervals are from a bootstrap over the four tasks.
                    Readiness does not read the label. At 15%, readiness is above random by a small margin ({GAIN(SELECTION.fb.groups[2].readiness[0])} and {GAIN(SELECTION.fb.groups[3].readiness[0])}); against all ten
                    blocks, predictive signal’s five are above under both models at 30% (shown) and, at 15%, above under the tree model (+0.005) and level under the linear model. On eleven more tables at 30%, read under the tree model only, predictive signal gained +0.047 [+0.035, +0.060].
                  </p>
                  <p className="mt-3">
                    The pools are built with a fixed share of damaged blocks, so these are tables where the wrong labels are known; the result says predictive signal sees that damage, not how often real tables carry it.
                  </p>
                </>
              }
            >
              <GainRows
                groups={[...GAIN_ROWS, ...VS_ALL_ROWS]}
                domain={[-0.02, 0.07]}
                ticks={[-0.02, 0, 0.02, 0.04, 0.06]}
                digits={3}
                tickLabel={(t) => (t === 0 ? '0' : GAIN(t).replace(/0$/, ''))}
              />
            </ChartCard>
          </div>

          <ChartCard
            id="selection-llm"
            title={`A fine-tuned 2B model scores ${SELECTION.llm2.gap[0].toFixed(1)} points higher on the blocks predictive signal picks`}
            note={`Qwen3.5-2B, ${SELECTION.llm2.pooled.signal}% against ${SELECTION.llm2.pooled.random}% on 600 questions from two tables, each training item repeated three times (F-LLM-2). ${SELECTION.llm2.collapsed} of ${SELECTION.llm2.of} runs collapse to one class. Predictive signal’s pick is level with all ten blocks (${SELECTION.llm2.pooled.all}%; ${GAIN1(SELECTION.llm2.vsAll[0])} points, interval ${GAIN1(SELECTION.llm2.vsAll[1])} to ${GAIN1(SELECTION.llm2.vsAll[2])}) on half the rows (${fmt(SELECTION.llm2.half.rows)} against ${fmt(SELECTION.llm2.all.rows)}) and half the steps (${SELECTION.llm2.half.steps} against ${SELECTION.llm2.all.steps}).`}
            legend={
              <>
                <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.ready.bg}`} />}>Gain, points of accuracy</Key>
                <Key swatch={<span className="h-3 w-0.5 bg-ink-muted" />}>95% interval</Key>
              </>
            }
            footer={`F-LLM-2: hotel_reservations and house16, three block seeds each (4 to 6), two training seeds. The gap is predictive signal’s pick minus a random pick, or minus all ten blocks; the interval is from resampling the 600 questions, and the detectable gap is ${SELECTION.llm2.detectable} points against a random pick and ${SELECTION.llm2.detectableVsAll} against all ten. The interval is pooled; each table’s gap is a point. Accuracy by table, predictive signal’s pick against a random pick (all ten blocks): hotel_reservations ${SELECTION.llm2.tables[0].signal}% against ${SELECTION.llm2.tables[0].random}% (${SELECTION.llm2.tables[0].all}%), house16 ${SELECTION.llm2.tables[1].signal}% against ${SELECTION.llm2.tables[1].random}% (${SELECTION.llm2.tables[1].all}%). A random five of ten blocks holds 12% to 17% wrong labels, so the comparison is clean data against about 15% damage. One small model, one method, two tables.`}
          >
            <GainRows groups={LLM_ROWS} domain={[-2, 6]} ticks={[-2, 0, 2, 4, 6]} digits={1} valuesWidth="8.5rem" tickLabel={(t) => String(t)} axisTitle="points of accuracy" />
            <More label="The first test, without repeated items (F-LLM)">
              <p>
                {`F-LLM trained on each item once, block seeds 1 to 3, on the same two tables: predictive signal’s pick ${SELECTION.llm.pooled.signal}% against ${SELECTION.llm.pooled.random}% for a random pick, a gap of ${GAIN1(SELECTION.llm.pooled.gap[0])} points, interval ${GAIN1(SELECTION.llm.pooled.gap[1])} to ${GAIN1(SELECTION.llm.pooled.gap[2])}. Part of that gain is that clean data kept this small model from collapsing to the majority class: ${SELECTION.llm.collapsed.random + SELECTION.llm.collapsed.signal} of ${SELECTION.llm.collapsed.of * 2} runs collapsed, ${SELECTION.llm.collapsed.random} of ${SELECTION.llm.collapsed.of} on a random pick against ${SELECTION.llm.collapsed.signal} of ${SELECTION.llm.collapsed.of} on predictive signal’s pick. By table, hotel_reservations ${SELECTION.llm.tables[0].signal}% against ${SELECTION.llm.tables[0].random}% (majority rate ${SELECTION.llm.tables[0].majority}%) and house16 ${SELECTION.llm.tables[1].signal}% against ${SELECTION.llm.tables[1].random}% (${SELECTION.llm.tables[1].majority}%). Repeating each item three times stopped the collapse and lifted the random pick more than predictive signal’s pick, which is why the gap above is smaller. The two tests used different block seeds.`}
              </p>
            </More>
          </ChartCard>

          <ChartCard
            id="selection-cleanml"
            title="On CleanML damage no pick beat random, because clean blocks barely helped these models"
            note={`Phase F: 12 tasks, two models each. Training on the five clean blocks instead of five random blocks raised the macro AUC by enough to count on ${SELECTION.phaseF.headroomPairs} of ${SELECTION.phaseF.pairs} task and model pairs, so there was nothing for a pick to find.`}
            legend={
              <>
                <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.ready.bg}`} />}>Interval above 0 on four or more of five seeds</Key>
                <Key swatch={<span className={`h-2.5 w-2.5 rounded-full border-[1.75px] ${BAND_COLOR.ready.border}`} />}>Fewer</Key>
              </>
            }
            footer={`Each dot is one task: the mean gain of the five clean blocks over five random blocks, over five block seeds. ${PHASE_F_TOP[0].task} under the ${PHASE_F_TOP[0].model} model (${GAIN(PHASE_F_TOP[0].value)}, ${PHASE_F_TOP[0].seeds} of 5 seeds) is the one pair that counts; the next largest is ${PHASE_F_TOP[1].task} under the ${PHASE_F_TOP[1].model} model (${GAIN(PHASE_F_TOP[1].value)}, ${PHASE_F_TOP[1].seeds} of 5), below the bar. No pick by predictive signal, readiness or both beat a random pick on any of the 12 tasks. On the three wrong-label tasks, where every flip goes from the majority class to the other, predictive signal’s five held a damaged block in 7 of 15 pools (11 blocks): mislabel_Credit_major 0.0 per pool against 2.2 for random, mislabel_EEG_major 1.8 against 2.6 and mislabel_USCensus_major 0.4 against 2.8. The Track T and language-model pools flipped labels chosen uniformly at random. Using all ten blocks beat every five-block pick.`}
          >
            <HeadroomStrip tasks={SELECTION.phaseF.tasks} />
          </ChartCard>
        </div>
      </Section>
);

export default TrainingData;
