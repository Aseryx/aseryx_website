import { SIGNAL_COLOR } from './bandColor.js';

const TICKS = [70, 72, 74, 76, 78, 80, 82, 84];

const at = (v) => `${((v - TICKS[0]) / (TICKS.at(-1) - TICKS[0])) * 100}%`;

const ROW = 'grid grid-cols-[minmax(0,1fr)_3.5rem] items-center gap-x-4 gap-y-1 sm:grid-cols-[13rem_minmax(0,1fr)_3.5rem]';

/** Accuracies as points on one scale, one row each; `picked` marks the reading's own set. The scale does not start at zero. */
const PointScale = ({ groups }) => (
  <div className="space-y-6">
    {groups.map((g) => (
      <div key={g.label}>
        {groups.length > 1 && <p className="mb-2 text-body-sm font-medium text-ink">{g.label}</p>}
        <ul className="space-y-3">
          {g.rows.map((r) => (
            <li key={r.name} className={ROW}>
              <span className="text-body-sm text-ink-secondary">{r.name}</span>
              <span className="relative order-3 col-span-2 block h-3 sm:order-none sm:col-span-1" aria-hidden="true">
                <span className="absolute inset-x-0 top-1/2 h-px bg-border" />
                <span
                  className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ${r.picked ? SIGNAL_COLOR.bg : 'bg-ink-secondary'}`}
                  style={{ left: at(r.value) }}
                />
              </span>
              <span className="text-right text-body-sm font-semibold tabular-nums text-ink">{r.value.toFixed(1)}%</span>
            </li>
          ))}
        </ul>
      </div>
    ))}
    <div className={`${ROW} text-body-sm text-ink-muted`} aria-hidden="true">
      <span className="hidden sm:block" />
      <span className="relative col-span-1 block h-5">
        {TICKS.filter((t, i) => i % 2 === 0).map((t) => (
          <span key={t} className="absolute -translate-x-1/2 tabular-nums" style={{ left: at(t) }}>
            {t}%
          </span>
        ))}
      </span>
    </div>
  </div>
);

export default PointScale;
