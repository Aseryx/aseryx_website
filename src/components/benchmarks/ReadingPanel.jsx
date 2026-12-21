import { BAND_COLOR } from './bandColor.js';
import { useWidth } from './useWidth.js';
import { signalPoints } from './signalReading.js';

/* The bridge between the layers: one reading of a table across a few steps of one change, on its own axis. */

const TEAL = BAND_COLOR.ready;
/** The two readings, each 0 to 100 on its own axis. */
const READINGS = {
  readiness: {
    name: 'Readiness',
    value: (s) => s.readiness,
    dot: 'bg-ink-secondary',
    stroke: 'stroke-ink-secondary',
    fill: 'fill-ink-secondary',
  },
  signal: {
    name: 'Predictive signal',
    value: (s) => signalPoints(s.signal * 1e6),
    dot: TEAL.bg,
    stroke: TEAL.stroke,
    fill: TEAL.fill,
  },
};

const TICKS = [0, 25, 50, 75, 100];
const H = 150;
const P = { l: 36, r: 12, t: 22, b: 28 };

/**
 * One reading ("readiness" or "signal") of a table across the steps of a change, as a line on its own axis. A label
 * sits above its point unless the line falls into it, then below, so the line never runs through it.
 */
const ReadingPanel = ({ steps, reading, ariaLabel }) => {
  const r = READINGS[reading];
  const [box, W] = useWidth(360);
  const x = (i) => P.l + ((i + 0.5) / steps.length) * (W - P.l - P.r);
  const y = (v) => P.t + (1 - v / 100) * (H - P.t - P.b);
  const values = steps.map(r.value);
  const path = values.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(v)}`).join('');
  const below = (i) => (i > 0 ? values[i - 1] > values[i] : values.length > 1 && values[1] > values[0]);

  return (
    <div className="min-w-0">
      <p className="flex items-center gap-2 text-body-sm text-ink-secondary">
        <span className={`h-2.5 w-2.5 rounded-full ${r.dot}`} />
        <span className="font-semibold text-ink">{r.name}</span>
        <span className="text-ink-muted">0 to 100</span>
      </p>
      <div ref={box} className="mt-1 min-w-0">
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={ariaLabel}>
          {TICKS.map((t) => (
            <g key={t}>
              <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} className="stroke-border" />
              <text x={P.l - 6} y={y(t) + 4} textAnchor="end" fontSize="11" className="fill-ink-muted">
                {t}
              </text>
            </g>
          ))}
          <path d={path} fill="none" strokeWidth="2" className={r.stroke} />
          {steps.map((s, i) => (
            <g key={s.label}>
              <circle cx={x(i)} cy={y(values[i])} r="5.5" className={r.fill} />
              <text x={x(i)} y={y(values[i]) + (below(i) ? 21 : -11)} textAnchor="middle" fontSize="12" fontWeight="600" className="fill-ink">
                {values[i]}
              </text>
              <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" className="fill-ink-muted">
                {s.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
};

export default ReadingPanel;
