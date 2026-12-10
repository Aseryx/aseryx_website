import { BAND_COLOR } from './bandColor.js';
import { useWidth } from './useWidth.js';

/*
 * Held-out results by version. A version built after a set was seen draws as a ring, since for it the set shows fit;
 * a version frozen before the set draws filled.
 */

const Axis = ({ W, l, r, y, ticks }) =>
  ticks.map((t) => (
    <g key={t}>
      <line x1={l} x2={W - r} y1={y(t)} y2={y(t)} className="stroke-border" />
      <text x={l - 6} y={y(t) + 4} textAnchor="end" fontSize="11" className="fill-ink-muted">
        {t}
      </text>
    </g>
  ));

const Point = ({ cx, cy, seen }) =>
  seen ? (
    <circle cx={cx} cy={cy} r="4.5" strokeWidth="1.75" className={`fill-card ${BAND_COLOR.ready.stroke}`} />
  ) : (
    <circle cx={cx} cy={cy} r="5" className={BAND_COLOR.ready.fill} />
  );

/** One mark of a held-out set: each version's share, [share, low, high] or [share] without an interval, and the share needed. */
const MarkPanel = ({ title, need, values, versions, seen }) => {
  const [box, W] = useWidth(420);
  const H = 170;
  const P = { l: 30, r: 8, t: 10, b: 24 };
  const x = (i) => P.l + ((i + 0.5) * (W - P.l - P.r)) / versions.length;
  const y = (v) => P.t + (1 - v / 100) * (H - P.t - P.b);
  return (
    <figure ref={box} className="min-w-0">
      <figcaption className="text-body-sm font-medium text-ink">
        {title}
        {need != null && <span className="font-normal text-ink-muted"> · needed {need.toFixed(0)}%</span>}
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 block w-full" role="img" aria-label={`${title}: ${values.map((value, i) => (value ? `${versions[i]} ${value[0]}%` : null)).filter(Boolean).join(', ')}`}>
        <Axis W={W} l={P.l} r={P.r} y={y} ticks={[0, 50, 100]} />
        {need != null && (
          <g>
            <line x1={P.l} x2={W - P.r} y1={y(need)} y2={y(need)} strokeDasharray="4 4" className={BAND_COLOR.serious.stroke} />
          </g>
        )}
        {versions.map((v, i) => (
          <text key={v} x={x(i)} y={H - 6} textAnchor="middle" fontSize="11" className="fill-ink-muted">
            {v}
          </text>
        ))}
        {values.map((value, i) =>
          value == null ? null : (
            <g key={versions[i]}>
              {value[1] != null && <line x1={x(i)} x2={x(i)} y1={y(value[1])} y2={y(value[2])} strokeWidth="2" className="stroke-ink-muted" />}
              <Point cx={x(i)} cy={y(value[0])} seen={seen.includes(versions[i])} />
            </g>
          ),
        )}
      </svg>
    </figure>
  );
};

/** Held-out set 9's marks as small multiples, one panel per mark. */
export const MarkIntervals = ({ marks, versions, seen }) => (
  <div className="grid gap-x-8 gap-y-6 md:grid-cols-2 [&>*]:min-w-0">
    {marks.map((m) => (
      <MarkPanel key={m.mark} title={m.mark} need={m.need} values={m.values} versions={versions} seen={seen} />
    ))}
  </div>
);

/** Good above dirty, in percent of pairs, by version: one line per held-out set, as far as its values run. */
export const SetLines = ({ series, versions, seen }) => {
  const [box, W] = useWidth(420);
  const H = 200;
  const P = { l: 30, r: 54, t: 12, b: 24 };
  const x = (i) => P.l + (i * (W - P.l - P.r)) / (versions.length - 1);
  const y = (v) => P.t + (1 - (v - 40) / 60) * (H - P.t - P.b);
  return (
    <div ref={box} className="min-w-0">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={series.map((s) => `${s.label}: ${s.values.join(', ')}`).join('; ')}>
        <Axis W={W} l={P.l} r={P.r} y={y} ticks={[40, 70, 100]} />
        {versions.map((v, i) => (
          <text key={v} x={x(i)} y={H - 6} textAnchor="middle" fontSize="11" className="fill-ink-muted">
            {v}
          </text>
        ))}
        {series.map((s) => (
          <g key={s.label}>
            <polyline points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} fill="none" strokeWidth="1.75" className="stroke-ink-muted" />
            {s.values.map((v, i) => (
              <Point key={versions[i]} cx={x(i)} cy={y(v)} seen={seen.includes(versions[i])} />
            ))}
            <text x={x(s.values.length - 1) + 8} y={y(s.values[s.values.length - 1]) + 4} fontSize="12" fontWeight="600" className="fill-ink">
              {s.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};

/** One cell per row sample: filled when it keeps its full file's band and a score within 5 points. */
export const StabilityGrid = ({ held, draws, version, earlier }) => (
  <div>
    <p className="text-body-sm text-ink-secondary">
      <span className="text-heading-lg font-semibold tabular-nums text-ink">
        {held} of {draws}
      </span>{' '}
      row samples of 100 to 10,000 rows keep their full file&rsquo;s band and score, within 5 points, under {version}
    </p>
    <ul className="mt-3 grid grid-cols-[repeat(30,minmax(0,1fr))] gap-[2px]" aria-hidden="true">
      {Array.from({ length: draws }, (_, i) => (
        <li key={i} className={`aspect-square rounded-[2px] ${i < held ? BAND_COLOR.ready.bg : `border ${BAND_COLOR.serious.border}`}`} />
      ))}
    </ul>
    <p className="mt-3 text-body-sm tabular-nums text-ink-muted">
      The same {draws} samples on earlier versions: {earlier.map((e) => `${e.version} kept ${e.held}`).join(', ')}
    </p>
  </div>
);
