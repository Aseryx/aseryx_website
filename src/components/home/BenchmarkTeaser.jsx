import Card from '../common/Card.jsx';
import MomentHeader from '../product/MomentHeader.jsx';
import RollingNumber from '../motion/numbers/RollingNumber.jsx';
import { BAND_COLOR } from '../benchmarks/bandColor.js';
import { bandOf } from '../../data/benchmarks.js';
import { signalReading } from '../benchmarks/signalReading.js';
import { BOARD } from '../../data/readinessBoard.js';
import { ROWS } from '../../data/boardRows.js';

// One table per score range, so the teaser shows the spread of the board rather than four ties at 100.
// The same readiness board, run and colours as /benchmarks.
const SPREAD = ['diabetes_indicators', '44_spambase', 'framingham', 'stroke'];
const rows = SPREAD.map((key) => ROWS.find((r) => r.key === key)).filter(Boolean);

// A table's predictive signal, or that it has none: the lookup's reading of the same data.
const signalLine = (signal) => (signal == null ? 'Predictive signal: not measured' : `Predictive signal: ${signal}`);

/** Coded moment: a slice of the readiness board. */
const BenchmarkTeaser = () => (
  <Card lift className="overflow-hidden" role="figure" aria-label="Assessments of public datasets: four tables with their readiness and predictive signal">
    <MomentHeader label="Assessments of public datasets" detail={BOARD.frozen} />
    <ul>
      {rows.map((t) => {
        const band = bandOf(t.score);
        const signal = signalReading(t.key);
        return (
          <li key={t.key} className="flex items-center gap-4 border-b border-border-light px-5 py-3.5 last:border-0">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-body text-ink">{t.name}</span>
              <span className="block text-body-sm text-ink-muted">{t.rows.toLocaleString('en-US')} rows</span>
              <span className="block text-body-sm text-ink-muted sm:hidden">{signalLine(signal)}</span>
            </span>
            <span className="hidden h-1.5 w-20 overflow-hidden rounded-r-sm bg-muted sm:block" aria-hidden="true">
              <span className="block h-full bg-ink" style={{ width: `${t.score}%` }} />
            </span>
            <span className="w-8 text-right text-heading-lg tabular-nums text-ink">
              <RollingNumber value={t.score} />
            </span>
            <span className="flex w-28 flex-col gap-0.5 text-body-sm text-ink-secondary sm:w-44">
              <span className="flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${BAND_COLOR[band.id].bg}`} aria-hidden="true" />
                {band.label}
              </span>
              <span className="hidden text-ink-muted sm:block">
                {signalLine(signal)}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
    <p className="px-5 py-3 text-body-sm text-ink-muted">Readiness checks every row; predictive signal uses a sample of up to 20,000 rows.</p>
  </Card>
);

export default BenchmarkTeaser;
