import { BAND_COLOR } from './bandColor.js';
import { useWidth } from './useWidth.js';

/* Layer 2's charts: what models trained on damaged tables lost, and how the readings ranked them. */

const TEAL = BAND_COLOR.ready;
const CORAL = BAND_COLOR.serious;

/** For each model, the rank agreement of readiness and of predictive signal with the model's accuracy, on 0 to 1. */
export const RankDots = ({ rows }) => {
  const [box, W] = useWidth(520);
  const P = { l: 52, r: 24, t: 14 };
  const row = 46;
  const H = P.t + rows.length * row + 22;
  const x = (v) => P.l + v * (W - P.l - P.r);
  return (
    <div ref={box} className="min-w-0">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={rows.map((r) => `${r.model}: readiness ${r.score}, predictive signal ${r.signal}`).join('; ')}>
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={P.t - 6} y2={H - 20} className="stroke-border" />
            <text x={x(t)} y={H - 4} textAnchor="middle" fontSize="11" className="fill-ink-muted">
              {t}
            </text>
          </g>
        ))}
        {rows.map((r, i) => {
          const cy = P.t + i * row + row / 2;
          return (
            <g key={r.model}>
              <text x={0} y={cy + 4} fontSize="12" fontWeight="600" className="fill-ink">
                {r.model}
              </text>
              <line x1={x(r.score)} x2={x(r.signal)} y1={cy} y2={cy} strokeWidth="2" className="stroke-border" />
              <circle cx={x(r.score)} cy={cy} r="6" className="fill-ink-secondary" />
              <text x={x(r.score)} y={cy - 11} textAnchor="middle" fontSize="11" className="fill-ink-secondary">
                {r.score}
              </text>
              <circle cx={x(r.signal)} cy={cy} r="6" className={TEAL.fill} />
              <text x={x(r.signal)} y={cy - 11} textAnchor="middle" fontSize="11" fontWeight="600" className="fill-ink">
                {r.signal}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const fmtPairs = (n) => (n == null ? 'no' : n.toLocaleString('en-US'));

/**
 * For each kind of damage, how often readiness and predictive signal order damaged copies as the model does; 50% is chance.
 * Below the dots, the number of pairs each reading was graded on.
 */
export const AgreementDots = ({ rows }) => {
  const [box, W] = useWidth(520);
  const P = { l: 120, r: 36, t: 8 };
  const row = 34;
  const H = P.t + rows.length * row + 22;
  const x = (v) => P.l + ((v - 40) / 60) * (W - P.l - P.r);

  return (
    <div ref={box} className="min-w-0">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={rows.map((r) => `${r.damage}: readiness ${r.score}% of ${fmtPairs(r.scorePairs)} pairs, predictive signal ${r.signal == null ? 'no pairs' : `${r.signal}% of ${fmtPairs(r.signalPairs)} pairs`}`).join('; ')}>
        {[50, 75, 100].map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={P.t} y2={H - 20} strokeDasharray={t === 50 ? '4 4' : undefined} className={t === 50 ? 'stroke-ink-muted' : 'stroke-border'} />
            <text x={x(t)} y={H - 4} textAnchor="middle" fontSize="11" className="fill-ink-muted">
              {t === 50 ? '50%, chance' : `${t}%`}
            </text>
          </g>
        ))}
        {rows.map((r, i) => {
          const cy = P.t + i * row + row / 2;
          return (
            <g key={r.damage}>
              <text x={0} y={cy + 4} fontSize="12" className="fill-ink">
                {r.damage}
              </text>
              {r.signal != null && <line x1={x(r.signal)} x2={x(r.score)} y1={cy} y2={cy} strokeWidth="2" className="stroke-border" />}
              <circle cx={x(r.score)} cy={cy} r="5.5" className="fill-ink-secondary" />
              <text x={x(r.score) + 10} y={cy + 4} fontSize="11" className="fill-ink-secondary">
                {r.signal != null ? r.score.toFixed(1) : ''}
              </text>
              {r.signal != null ? (
                <g>
                  <circle cx={x(r.signal)} cy={cy} r="5.5" className={TEAL.fill} />
                  <text x={x(r.signal) - 10} y={cy + 4} textAnchor="end" fontSize="11" fontWeight="600" className="fill-ink">
                    {r.signal.toFixed(1)}
                  </text>
                </g>
              ) : (
                <>
                  <text x={x(r.score) + 10} y={cy + 1} fontSize="11" className="fill-ink-secondary">
                    {r.score.toFixed(1)}
                  </text>
                  <text x={x(r.score) + 10} y={cy + 14} fontSize="11" className="fill-ink-muted">
                    predictive signal: no pairs
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>
      <table className="mt-4 w-full text-body-sm">
        <caption className="pb-2 text-left font-medium text-ink">Pairs each reading was graded on</caption>
        <thead>
          <tr className="border-b border-border text-ink-muted">
            <th scope="col" className="py-1.5 pr-4 text-left font-normal">
              Kind of damage
            </th>
            <th scope="col" className="py-1.5 pr-4 text-right font-normal">
              Readiness
            </th>
            <th scope="col" className="py-1.5 text-right font-normal">
              Predictive signal
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.damage} className="border-b border-border-light">
              <th scope="row" className="py-1.5 pr-4 text-left font-normal text-ink">
                {r.damage}
              </th>
              <td className="py-1.5 pr-4 text-right tabular-nums text-ink-secondary">{fmtPairs(r.scorePairs)}</td>
              <td className="py-1.5 text-right tabular-nums text-ink-secondary">{r.signalPairs == null ? 'None' : fmtPairs(r.signalPairs)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const ROW = 'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 sm:grid-cols-[12rem_minmax(0,1fr)_6.5rem]';

/** One share on a track from 0 to 100%. A share of zero is a tick at the track's start with its own label. */
const ShareRow = ({ label, flagged, of, bar }) => {
  const share = (flagged / of) * 100;
  return (
    <li className={ROW}>
      <span className="text-body-sm text-ink-secondary">{label}</span>
      <span className="relative order-3 col-span-2 block h-3 rounded-full bg-border sm:order-none sm:col-span-1" aria-hidden="true">
        {flagged === 0 ? (
          <>
            <span className="absolute left-0 top-1/2 -translate-y-1/2 whitespace-nowrap bg-card pl-3 pr-2 text-body-sm text-ink-muted">0, never flagged</span>
            <span className="absolute -inset-y-1 left-0 w-[3px] rounded-full bg-ink" />
          </>
        ) : (
          <span className={`absolute inset-y-0 left-0 rounded-full ${bar}`} style={{ width: `max(${share}%, 4px)` }} />
        )}
      </span>
      <span className="text-body-sm tabular-nums text-ink sm:text-right">
        <span className="font-semibold">
          {flagged} of {of}
        </span>
        {flagged > 0 && <span className="ml-1.5 text-ink-muted">{share >= 10 ? Math.round(share) : share.toFixed(1)}%</span>}
      </span>
    </li>
  );
};

/** Where "one column predicts the label" fired: caught on planted copies of the label, and not fired on clean tables and real files. */
export const SeparationBars = ({ planted, clean, realFiles, pairSides }) => (
  <div className="space-y-6">
    <div>
      <p className="text-body-sm font-medium text-ink">Caught when it should be</p>
      <ul className="mt-3 space-y-3">
        <ShareRow label="Planted copies of the label" flagged={planted.flagged} of={planted.of} bar={TEAL.bg} />
      </ul>
    </div>
    <div>
      <p className="text-body-sm font-medium text-ink">Fired when it shouldn&rsquo;t</p>
      <ul className="mt-3 space-y-3">
        <ShareRow label="The same tables, clean" flagged={clean.flagged} of={clean.of} bar={CORAL.bg} />
        <ShareRow label="CleanML table sides" flagged={pairSides.flagged} of={pairSides.of} bar={CORAL.bg} />
        <ShareRow label="Real files in the census" flagged={realFiles.flagged} of={realFiles.of} bar="bg-ink-secondary" />
      </ul>
    </div>
    <div className={`${ROW} text-body-sm text-ink-muted`} aria-hidden="true">
      <span className="hidden sm:block" />
      <span className="col-span-2 flex justify-between sm:col-span-1">
        <span>0%</span>
        <span>50%</span>
        <span>100%</span>
      </span>
    </div>
  </div>
);
