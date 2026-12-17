import Card from '../common/Card.jsx';
import MomentHeader from '../product/MomentHeader.jsx';
import ScoreDial from '../motion/certificate/ScoreDial.jsx';
import { BAND_COLOR } from '../benchmarks/bandColor.js';
import { bandOf } from '../../data/benchmarks.js';
import BOARD_ROWS from '../../data/readinessBoard.js';
import { signalReading } from '../benchmarks/signalReading.js';

// A public table from the readiness board, so the certificate shows a real 0.14
// result. The board keeps only the weakest check's figure, so that is the one shown.
const TABLE = BOARD_ROWS.find((r) => r.key === 'diabetes_indicators');
const BAND = bandOf(TABLE.score);

// The same table's predictive signal, as the certificate shows it: a band in words and the AUC to
// three decimals on a sample of up to 20,000 rows, measured in a secure enclave.
const SAMPLE_CAP = 20000;
const SIGNAL = signalReading(TABLE.key);
const SIGNAL_SAMPLE = Math.min(TABLE.rows, SAMPLE_CAP).toLocaleString('en-US');

// What a table with a label column also shows, in the certificate's own words.
const SIGNAL_LINES = [
  {
    name: 'Predictive signal',
    counts: `${SIGNAL.words}: how well the other columns predict the label (AUC ${SIGNAL.auc} on a ${SIGNAL_SAMPLE}-row sample)`,
  },
  { name: 'One column predicts the label', counts: 'Shown when a single column alone separates the labels. It names that column.' },
];

// What each check counts, in the score preview's words.
const CHECKS = [
  { name: 'Structure', counts: "Entries that don't fit the columns, or show garbled text" },
  { name: 'Cell quality', counts: 'Malformed and one-off values' },
  { name: 'Completeness', counts: 'Blank cells, at their share' },
  { name: 'Duplicates', counts: 'Repeated entries' },
  { name: 'Labels', counts: 'Identical entries with different labels' },
];

/** Coded moment: a quality certificate, after the demo's certificate page. */
const CertificateMoment = () => (
  <Card
    lift
    className="overflow-hidden"
    role="figure"
    aria-label={`A quality certificate for ${TABLE.name}: readiness ${TABLE.score}, ${BAND.label}; predictive signal ${SIGNAL.words.toLowerCase()}, AUC ${SIGNAL.auc}`}
  >
    <MomentHeader label="Quality certificate" detail={TABLE.source} />
    {/* The dial fills to the score the first time it's half on screen, then rests */}
    <div className="flex flex-col gap-5 px-5 py-5 sm:flex-row sm:items-center sm:gap-6">
      <ScoreDial score={TABLE.score} size={128} className="shrink-0 text-ink" />
      <div>
        <p className="text-body font-medium text-ink">{TABLE.name}</p>
        <p className="mt-1 text-body-sm text-ink-muted">
          {TABLE.rows.toLocaleString('en-US')} entries, {TABLE.cols} columns
        </p>
        <p className="mt-4 flex items-center gap-1.5 text-body-sm text-ink-secondary">
          <span className={`h-2 w-2 rounded-full ${BAND_COLOR[BAND.id].bg}`} aria-hidden="true" />
          {BAND.label}
        </p>
        <p className="mt-1 text-body-sm text-ink-muted">Lowest check: {TABLE.lowest}</p>
        <p className="mt-1 text-body-sm text-ink-secondary">Predictive signal: {SIGNAL.words}</p>
      </div>
    </div>
    <ul className="border-t border-border-light">
      {CHECKS.map((check) => (
        <li
          key={check.name}
          className="flex flex-col gap-0.5 border-b border-border-light px-5 py-3 last:border-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
        >
          <span className="text-body text-ink">{check.name}</span>
          <span className="text-body-sm text-ink-muted sm:text-right">{check.counts}</span>
        </li>
      ))}
    </ul>
    <p className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-border-light px-5 pb-1 pt-4 text-body-sm font-medium text-ink">
      <span>What it can teach a model</span>
      <span className="font-normal text-ink-muted">Measured in a secure enclave</span>
    </p>
    <ul>
      {SIGNAL_LINES.map((line) => (
        <li
          key={line.name}
          className="flex flex-col gap-0.5 border-b border-border-light px-5 py-3 last:border-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
        >
          <span className="text-body text-ink">{line.name}</span>
          <span className="text-body-sm text-ink-muted sm:max-w-[20rem] sm:text-right">{line.counts}</span>
        </li>
      ))}
    </ul>
  </Card>
);

export default CertificateMoment;
