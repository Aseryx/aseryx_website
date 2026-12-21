import { SIGNAL_BANDS } from '../../data/layerTests.js';
import { BAND_COLOR } from './bandColor.js';
import { useWidth } from './useWidth.js';

/* The bridge between the layers: one reading of a table across a few steps of one change, on its own axis. */

const TEAL = BAND_COLOR.ready;
const STRONG = SIGNAL_BANDS.strong / 1e6;
const MODERATE = SIGNAL_BANDS.moderate / 1e6;

const bandWord = (auc) => (auc >= STRONG ? 'Strong' : auc >= MODERATE ? 'Moderate' : 'Weak');

/** The two readings, each on the scale it is reported in: readiness 0 to 100, predictive signal an AUC from 0.5 to 1. */
const READINGS = {
  readiness: {
    name: 'Readiness',
    scale: '0 to 100',
    domain: [0, 100],
    ticks: [0, 25, 50, 75, 100],
    value: (s) => s.readiness,
    lines: (v) => [String(v)],
    dot: 'bg-ink-secondary',
    stroke: 'stroke-ink-secondary',
    fill: 'fill-ink-secondary',
    height: 150,
    bands: [],
  },
  signal: {
    name: 'Predictive signal',
    scale: 'AUC, 0.5 to 1',
    domain: [0.5, 1],
    ticks: [0.5, 0.6, 0.7, 0.8, 0.9, 1],
    value: (s) => s.signal,
    lines: (v) => [v.toFixed(3), bandWord(v)],
    dot: TEAL.bg,
    stroke: TEAL.stroke,
    fill: TEAL.fill,
    height: 210,
    bands: [
      { at: STRONG, name: 'Strong' },
      { at: MODERATE, name: 'Moderate' },
    ],
  },
};

const P = { l: 36, r: 62, t: 22, b: 28 };

/**
 * One reading ("readiness" or "signal") of a table across the steps of a change, as a line on its own axis. Label
 * signal marks where the moderate and strong bands start and names the band under each value. A label sits above its
 * point unless the line falls into it, then below, so the line never runs through it.
 */
const ReadingPanel = ({ steps, reading, ariaLabel }) => {
  const r = READINGS[reading];
  const H = r.height;
  const [box, W] = useWidth(360);
  const [lo, hi] = r.domain;
  const x = (i) => P.l + ((i + 0.5) / steps.length) * (W - P.l - P.r);
  const y = (v) => P.t + (1 - (v - lo) / (hi - lo)) * (H - P.t - P.b);
  const values = steps.map(r.value);
  const path = values.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(v)}`).join('');
  const below = (i) => (i > 0 ? values[i - 1] > values[i] : values.length > 1 && values[1] > values[0]);

  return (
    <div className="min-w-0">
      <p className="flex items-center gap-2 text-body-sm text-ink-secondary">
        <span className={`h-2.5 w-2.5 rounded-full ${r.dot}`} />
        <span className="font-semibold text-ink">{r.name}</span>
        <span className="text-ink-muted">{r.scale}</span>
      </p>
      <div ref={box} className="mt-1 min-w-0">
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={ariaLabel}>
          {r.ticks.map((t) => (
            <g key={t}>
              <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} className="stroke-border" />
              <text x={P.l - 6} y={y(t) + 4} textAnchor="end" fontSize="11" className="fill-ink-muted">
                {t}
              </text>
            </g>
          ))}
          {r.bands.map((b) => (
            <g key={b.name}>
              <line x1={P.l} x2={W - P.r + 6} y1={y(b.at)} y2={y(b.at)} strokeDasharray="4 3" className="stroke-ink-muted" />
              <text x={W - P.r + 10} y={y(b.at) + 4} fontSize="11" className="fill-ink-muted">
                {b.name}
              </text>
            </g>
          ))}
          <path d={path} fill="none" strokeWidth="2" className={r.stroke} />
          {steps.map((s, i) => (
            <g key={s.label}>
              <circle cx={x(i)} cy={y(values[i])} r="5.5" className={r.fill} />
              {r.lines(values[i]).map((line, k, all) => (
                <text
                  key={line}
                  x={x(i)}
                  y={y(values[i]) + (below(i) ? 21 + k * 12 : -11 - (all.length - 1 - k) * 12)}
                  textAnchor="middle"
                  fontSize={k === 0 ? 12 : 11}
                  fontWeight={k === 0 ? 600 : 400}
                  className={k === 0 ? 'fill-ink' : 'fill-ink-secondary'}
                >
                  {line}
                </text>
              ))}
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
