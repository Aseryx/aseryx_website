import { useState } from 'react';
import { tone } from '../../components/benchmarks/bandColor.js';
import { GOOD, DIRTY, LABELLED, MISSES, FIELD_LABEL, PAIRS } from './boardData.js';
import { BandBar, bandsOf, ScrollX, tipAt, Tip, STICKY_FIRST, Head, DatasetName, ScoreCell } from './parts.jsx';
import { fmt, capital } from './format.js';

/** Known good and known dirty datasets, each split by band. */
export const AgreementBars = () => (
  <dl className="space-y-5">
    {[
      ['Known good', GOOD],
      ['Known dirty', DIRTY],
    ].map(([label, lane]) => (
      <div key={label} className="grid gap-2 sm:grid-cols-[9rem_1fr] sm:gap-6">
        <dt className="text-body-sm font-medium text-ink">
          {label}
          <span className="block font-normal text-ink-muted">{lane.length} datasets</span>
        </dt>
        <dd>
          <BandBar bands={bandsOf(lane)} />
        </dd>
      </div>
    ))}
  </dl>
);

// Score against size: rows on a log scale, from 100 to past the biggest dataset
export const SIZED = LABELLED.filter((r) => r.rows);

const LOG = [2, Math.log10(Math.max(...SIZED.map((r) => r.rows)) * 1.5)];

const SC = { W: 800, H: 360, l: 40, r: 16, t: 16, b: 40 };

const sx = (rows) => SC.l + ((Math.log10(rows) - LOG[0]) / (LOG[1] - LOG[0])) * (SC.W - SC.l - SC.r);

const sy = (score) => SC.t + (1 - score / 100) * (SC.H - SC.t - SC.b);

const ROW_TICKS = [
  [100, '100'],
  [1000, '1k'],
  [10000, '10k'],
  [100000, '100k'],
  [1000000, '1M'],
].filter(([v]) => Math.log10(v) <= LOG[1]);

/** Colour is the band; shape is the label written down before scoring (filled good, ring dirty). */
export const SizeScatter = () => {
  const [tip, setTip] = useState(null);
  return (
    <ScrollX>
      <div className="relative min-w-[36rem]">
        <svg viewBox={`0 0 ${SC.W} ${SC.H}`} className="block w-full" role="img" aria-label={`Readiness against rows for ${SIZED.length} labelled datasets`}>
          {[0, 50, 70, 90, 100].map((s) => (
            <g key={s}>
              <line x1={SC.l} x2={SC.W - SC.r} y1={sy(s)} y2={sy(s)} className={s === 0 ? 'stroke-ink-muted' : 'stroke-border'} />
              <text x={SC.l - 8} y={sy(s) + 4} textAnchor="end" fontSize="11" className="fill-ink-muted">
                {s}
              </text>
            </g>
          ))}
          {ROW_TICKS.map(([v, label]) => (
            <text key={v} x={sx(v)} y={sy(0) + 18} textAnchor="middle" fontSize="11" className="fill-ink-muted">
              {label}
            </text>
          ))}
          <text x={SC.W - SC.r} y={SC.H - 4} textAnchor="end" fontSize="11" className="fill-ink-muted">
            Rows, log scale
          </text>
          {SIZED.map((r) => {
            const cx = sx(r.rows);
            const cy = sy(r.score);
            const on = tip?.id === r.key;
            const color = tone(r.score);
            return (
              <g
                key={r.key}
                onPointerEnter={() =>
                  setTip({
                    id: r.key,
                    value: r.score,
                    name: r.name,
                    detail: `${fmt(r.rows)} rows, known ${r.group} before scoring`,
                    style: tipAt(cx, cy, SC.W, SC.H),
                  })
                }
                onPointerLeave={() => setTip(null)}
              >
                <circle cx={cx} cy={cy} r="12" fill="transparent" />
                <circle cx={cx} cy={cy} r={on ? 8.5 : 7} className="fill-card" />
                {r.group === 'dirty' ? (
                  <circle cx={cx} cy={cy} r={on ? 5.5 : 4.25} strokeWidth="1.75" className={`fill-card ${color.stroke}`} />
                ) : (
                  <circle cx={cx} cy={cy} r={on ? 6.5 : 5} className={color.fill} />
                )}
              </g>
            );
          })}
        </svg>
        {tip && <Tip {...tip} />}
      </div>
    </ScrollX>
  );
};

/** Every miss, named, with the check that cost it most where the board notes one. */
export const MissTable = () => (
  <ScrollX>
    <table className={`w-full min-w-[44rem] text-left text-body-sm ${STICKY_FIRST}`}>
      <caption className="sr-only">Datasets where the score disagreed with the label written down before scoring</caption>
      <thead>
        <tr className="border-b border-ink">
          <Head>Dataset</Head>
          <Head>Picked as</Head>
          <Head>Readiness</Head>
          <Head>Weakest check</Head>
          <Head>Industry</Head>
        </tr>
      </thead>
      <tbody>
        {MISSES.map((r) => (
          <tr key={r.key} className="border-b border-border align-top">
            <th scope="row" className="py-3 pr-4 font-normal">
              <DatasetName row={r} />
            </th>
            <td className="py-3 pr-4 text-ink-secondary">Known {r.group}</td>
            <td className="py-3 pr-4">
              <ScoreCell score={r.score} />
            </td>
            <td className="py-3 pr-4 text-ink-secondary">{r.lowest ? capital(r.lowest) : 'Not noted'}</td>
            <td className="py-3 text-ink-secondary">{FIELD_LABEL[r.field]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </ScrollX>
);

/** Each pair on one line: the copy with errors a ring, the cleaned copy filled in its band's colour. */
export const PairsChart = () => (
  <ol>
    {PAIRS.map((p) => (
      <li
        key={p.name}
        className="grid grid-cols-[1fr_4.5rem] items-center gap-x-3 gap-y-1 py-1.5 sm:grid-cols-[minmax(0,16rem)_1fr_5rem]"
      >
        {/* On narrow screens the name takes its own line above the pair, in full. */}
        <span className="col-span-2 text-body-sm text-ink-secondary sm:col-span-1 sm:truncate" title={`${p.name}, ${p.errors}`}>
          <span className="text-ink">{p.name}</span>, {p.errors}
        </span>
        <span className="relative h-5" aria-hidden="true">
          <span className="absolute inset-x-0 top-1/2 h-px bg-border" />
          {[50, 70, 90].map((s) => (
            <span key={s} className="absolute inset-y-0 w-px bg-border" style={{ left: `${s}%` }} />
          ))}
          {p.gap > 0 && (
            <span className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-ink-muted" style={{ left: `${p.dirty}%`, width: `${p.gap}%` }} />
          )}
          <span
            className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.75px] border-ink-secondary bg-card"
            style={{ left: `${p.dirty}%` }}
          />
          <span
            className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card ${tone(p.clean).bg}`}
            style={{ left: `${p.clean}%` }}
          />
        </span>
        <span className="text-right text-body-sm tabular-nums text-ink-secondary">
          {p.gap > 0 ? (
            <>
              {p.dirty} to <span className="text-ink">{p.clean}</span>
            </>
          ) : (
            <>
              <span className="text-ink">{p.clean}</span>, level
            </>
          )}
        </span>
      </li>
    ))}
  </ol>
);
