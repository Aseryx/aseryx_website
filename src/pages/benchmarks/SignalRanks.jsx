import Section from '../../components/common/Section.jsx';
import { BAND_COLOR } from '../../components/benchmarks/bandColor.js';
import { ROWS } from '../../data/boardRows.js';
import { RANK_POOL, RANK_ROWS, RANK_VERSIONS } from '../../data/signalRanks.js';
import { ChartCard, Key } from './parts.jsx';
import RankChart from './RankChart.jsx';
import { pct } from './format.js';

const NAMES = new Map(ROWS.map((r) => [r.key, r.name]));

const TONE = { strong: 'ready', weak: 'serious' };

const GROUP = { strong: `Among the ${RANK_ROWS.length / 2} strongest models`, weak: `Among the ${RANK_ROWS.length / 2} weakest models` };

const DATASETS = RANK_ROWS.map(([key, trains, readings, auc]) => ({ key, name: NAMES.get(key), trains, tone: TONE[trains], readings, auc }));

/** Predictive signal from 0 to 100, as the app shows it: 0 is chance. */
const points = (ppm) => Math.round(Math.max(0, 2 * ppm - 1_000_000) / 10_000);

const COLUMNS = [
  ...RANK_VERSIONS.map((v, i) => ({
    version: v.version,
    stage: v.reading,
    share: pct(v.share),
    name: `${v.version} ${v.reading}`,
    value: (r) => r.readings[i],
    show: (r) => (v.reading === 'signal' ? points(r.readings[i]) : r.readings[i]),
  })),
  { version: 'Model', stage: 'actual order', name: 'Trained model', value: (r) => r.auc, show: (r) => `AUC ${r.auc.toFixed(3)}` },
];

const { datasets, pairs, middle } = RANK_POOL;

/** What each version's reading said about the models: the readiness versions, then predictive signal, then the models' own order. */
const SignalRanks = () => (
  <Section spacing="none" className="border-t border-border py-12 md:py-16" aria-labelledby="signal-ranks">
    <h2 id="signal-ranks" className="text-display-lg text-ink">
      What predictive signal added
    </h2>
    <p className="mt-3 max-w-3xl text-body text-ink-secondary">
      Versions up to 0.12 measured only readiness: how clean a table is. Version 0.13 added predictive signal, which follows how well models trained on the
      data perform.
    </p>
    <div className="mt-8">
      <ChartCard
        id="chart-signal-ranks"
        title="Rank by version"
        note={`The eight datasets that train the strongest models and the eight that train the weakest, of ${datasets}. The percentage is how often a version put two of the ${datasets} in the same order as the trained models; 50% is chance. The datasets answer different questions, so this does not show which one to choose for a task.`}
        shown={`${DATASETS.length} of ${datasets} datasets`}
        legend={
          <>
            <Key swatch={<span className={`h-0.5 w-4 rounded-full ${BAND_COLOR.ready.bg}`} />}>{GROUP.strong}</Key>
            <Key swatch={<span className={`h-0.5 w-4 rounded-full ${BAND_COLOR.serious.bg}`} />}>{GROUP.weak}</Key>
          </>
        }
        footer={`Readiness checks for clean data and was not built to predict models. The models are tree models, scored on rows they were not trained on, and every dataset is public and has two possible answers. Readiness was read from each whole table; predictive signal from its training rows only, 70% of the table and at most 7,000 rows. Tied datasets share a rank. The percentages cover all ${pairs} pairs of the ${datasets} datasets. On the ${middle.datasets} datasets between the two groups, predictive signal was right on ${pct(middle.share)} of pairs, with a 95% interval of ${middle.low} to ${middle.high}, which includes chance. We made this comparison afterwards, on datasets we had already tested, so it describes past results and is not a new test.`}
      >
        <RankChart
          rows={DATASETS}
          columns={COLUMNS}
          label={`Rank of ${DATASETS.length} datasets by readiness in versions 0.6 to 0.12, by predictive signal in 0.13 and 0.14, and by the models trained on them`}
          detail={(r, column) => `${GROUP[r.trains]}. ${column.name}`}
        />
      </ChartCard>
    </div>
  </Section>
);

export default SignalRanks;
