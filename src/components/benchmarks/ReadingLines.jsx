import { BAND_COLOR } from './bandColor.js';
import { useWidth } from './useWidth.js';

/* The bridge between the layers: readiness and label signal read on the same table as one thing changes. */

const TEAL = BAND_COLOR.ready;
const TICKS = [0, 25, 50, 75, 100];

/**
 * Two readings across a few steps of one change to a table, each on a scale of 0 to 100: readiness a grey line,
 * label signal a teal one. A value sits on the side of its point that faces away from the other reading, so the two
 * never cover each other.
 */
const ReadingLines = ({ steps, ariaLabel }) => {
  const [box, W] = useWidth(360);
  const P = { l: 30, r: 12, t: 26, b: 34 };
  const H = 220;
  const x = (i) => P.l + ((i + 0.5) / steps.length) * (W - P.l - P.r);
  const y = (v) => P.t + (1 - v / 100) * (H - P.t - P.b);
  const path = (key) => steps.map((s, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(s[key])}`).join('');

  return (
    <div ref={box} className="min-w-0">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={ariaLabel}>
        {TICKS.map((t) => (
          <g key={t}>
            <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} className="stroke-border" />
            <text x={P.l - 6} y={y(t) + 4} textAnchor="end" fontSize="11" className="fill-ink-muted">
              {t}
            </text>
          </g>
        ))}
        <path d={path('readiness')} fill="none" strokeWidth="2" className="stroke-ink-secondary" />
        <path d={path('signal')} fill="none" strokeWidth="2" className={TEAL.stroke} />
        {steps.map((s, i) => {
          const readinessAbove = s.readiness >= s.signal;
          return (
            <g key={s.label}>
              <circle cx={x(i)} cy={y(s.readiness)} r="5.5" className="fill-ink-secondary" />
              <circle cx={x(i)} cy={y(s.signal)} r="5.5" className={TEAL.fill} />
              <text x={x(i)} y={y(s.readiness) + (readinessAbove ? -11 : 19)} textAnchor="middle" fontSize="12" className="fill-ink-secondary">
                {s.readiness}
              </text>
              <text x={x(i)} y={y(s.signal) + (readinessAbove ? 21 : -11)} textAnchor="middle" fontSize="12" fontWeight="600" className="fill-ink">
                {s.signal.toFixed(1)}
              </text>
              <text x={x(i)} y={H - 10} textAnchor="middle" fontSize="11" className="fill-ink-muted">
                {s.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default ReadingLines;
