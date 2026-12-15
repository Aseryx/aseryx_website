import { BAND_COLOR } from './bandColor.js';
import { useWidth } from './useWidth.js';

/* Layer 2's choice of training data: the gain of a pick over a random pick, as intervals, and where it was and was not there to find. */

const TEAL = BAND_COLOR.ready;

const ROW = 'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 sm:grid-cols-[7.5rem_minmax(0,1fr)_var(--values,9.5rem)]';

const sign = (v, digits) => `${v < 0 ? '-' : '+'}${Math.abs(v).toFixed(digits)}`;

/**
 * Rows of one gain each on a shared axis. A row is [value, low, high] or [value] when it has no interval; its dot is filled
 * when the interval (or the value, with none) is above 0 and a ring when it includes 0. `tone` picks the dot's colour.
 */
export const GainRows = ({ groups, domain, ticks, digits, tickLabel, valuesWidth, axisTitle }) => {
  const span = domain[1] - domain[0];
  const at = (v) => `${((v - domain[0]) / span) * 100}%`;
  return (
    <div style={valuesWidth ? { '--values': valuesWidth } : undefined}>
      <div className="space-y-5">
        {groups.map((g) => (
          <div key={g.label}>
            <p className="text-body-sm font-medium text-ink">{g.label}</p>
            <ul className="mt-2 space-y-2.5">
              {g.rows.map((r) => {
                const [v, low, high] = r.value;
                const above = (low ?? v) > 0;
                const color = r.tone === 'signal' ? TEAL : null;
                return (
                  <li key={r.name} className={ROW}>
                    <span className="text-body-sm text-ink-secondary">{r.name}</span>
                    <span className="relative order-3 col-span-2 block h-5 sm:order-none sm:col-span-1" aria-hidden="true">
                      <span className="absolute inset-y-0 w-px bg-ink-muted" style={{ left: at(0) }} />
                      {low != null && <span className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-ink-muted" style={{ left: at(low), width: `calc(${at(high)} - ${at(low)})` }} />}
                      {low != null && <span className="absolute top-1/2 h-2.5 w-0.5 -translate-y-1/2 bg-ink-muted" style={{ left: at(low) }} />}
                      {high != null && <span className="absolute top-1/2 h-2.5 w-0.5 -translate-y-1/2 bg-ink-muted" style={{ left: at(high) }} />}
                      <span
                        className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 ${
                          color ? color.border : 'border-ink-secondary'
                        } ${above ? (color ? color.bg : 'bg-ink-secondary') : 'bg-card'}`}
                        style={{ left: at(v) }}
                      />
                    </span>
                    <span className="text-body-sm tabular-nums text-ink sm:text-right">
                      <span className="font-semibold">{sign(v, digits)}</span>
                      {low != null && (
                        <span className="ml-1.5 text-ink-muted">
                          [{sign(low, digits)}, {sign(high, digits)}]
                        </span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className={`${ROW} mt-3`} aria-hidden="true">
        <span className="hidden sm:block" />
        <span className="relative order-3 col-span-2 block h-4 sm:order-none sm:col-span-1">
          {ticks.map((t) => (
            <span key={t} className="absolute top-0 -translate-x-1/2 text-body-sm tabular-nums text-ink-muted" style={{ left: at(t) }}>
              {tickLabel ? tickLabel(t) : t}
            </span>
          ))}
        </span>
      </div>
      {axisTitle && (
        <div className={`${ROW} mt-1`} aria-hidden="true">
          <span className="hidden sm:block" />
          <span className="order-3 col-span-2 block text-center text-body-sm text-ink-muted sm:order-none sm:col-span-1">{axisTitle}</span>
        </div>
      )}
    </div>
  );
};

/**
 * Each task's gain from training on the five clean blocks over five random blocks, one row per model. A ring is a task where
 * the gain's interval is above 0 on fewer than four of five block seeds; a filled dot is one where it is on four or more.
 */
export const HeadroomStrip = ({ tasks, domain = [-0.02, 0.1], ticks = [-0.02, 0, 0.04, 0.08] }) => {
  const [box, W] = useWidth(520);
  const P = { l: 56, r: 16, t: 8 };
  const row = 76;
  const H = P.t + 2 * row + 22;
  const x = (v) => P.l + ((v - domain[0]) / (domain[1] - domain[0])) * (W - P.l - P.r);
  // A deterministic spread so dots that share a value do not hide each other.
  const dy = (i) => ((i % 6) - 2.5) * 8;
  const models = [
    ['tree', 'Tree'],
    ['linear', 'Linear'],
  ];
  return (
    <div ref={box} className="min-w-0">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block w-full"
        role="img"
        aria-label={models
          .map(([key, name]) => `${name} model: ${tasks.map((t) => `${t.task} ${sign(t[key][0], 3)}, interval above 0 on ${t[key][1]} of 5 seeds`).join('; ')}`)
          .join('. ')}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={P.t} y2={H - 22} className={t === 0 ? 'stroke-ink-muted' : 'stroke-border'} />
            <text x={x(t)} y={H - 6} textAnchor="middle" fontSize="11" className="fill-ink-muted">
              {t === 0 ? '0' : sign(t, 2)}
            </text>
          </g>
        ))}
        {models.map(([key, name], m) => {
          const cy = P.t + m * row + row / 2;
          return (
            <g key={key}>
              <text x={0} y={cy + 4} fontSize="12" fontWeight="600" className="fill-ink">
                {name}
              </text>
              {tasks.map((t, i) => {
                const [v, seeds] = t[key];
                const met = seeds >= 4;
                return (
                  <g key={t.task}>
                    <circle
                      cx={x(v)}
                      cy={cy + dy(i)}
                      r="5"
                      strokeWidth="1.75"
                      className={met ? `${TEAL.fill} stroke-card` : `fill-card ${TEAL.stroke}`}
                    />
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
