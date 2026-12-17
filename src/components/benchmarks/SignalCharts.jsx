import { BAND_COLOR } from './bandColor.js';
import { useWidth } from './useWidth.js';

/* Layer 2's charts: what models trained on damaged tables lost, and how the readings ranked them. */

const TEAL = BAND_COLOR.ready;
const CORAL = BAND_COLOR.serious;

const Grid = ({ W, l, r, y, ticks, label }) =>
  ticks.map((t) => (
    <g key={t}>
      <line x1={l} x2={W - r} y1={y(t)} y2={y(t)} className="stroke-border" />
      <text x={l - 6} y={y(t) + 4} textAnchor="end" fontSize="11" className="fill-ink-muted">
        {label ? label(t) : t}
      </text>
    </g>
  ));

/** A point by damage: wrong labels a dot, blanks a square, duplicates a diamond. */
const Mark = ({ damage, cx, cy, className }) => {
  if (damage === 'blank') return <rect x={cx - 5} y={cy - 5} width="10" height="10" strokeWidth="1.75" className={`fill-card ${className}`} />;
  if (damage === 'dup') return <path d={`M${cx},${cy - 6.5}L${cx + 6.5},${cy}L${cx},${cy + 6.5}L${cx - 6.5},${cy}Z`} strokeWidth="1.75" className={`fill-card ${className}`} />;
  return <circle cx={cx} cy={cy} r="5" strokeWidth="2" className={`stroke-card ${className}`} />;
};

const DAMAGE_NAME = { clean: 'clean', wrong: 'wrong labels', blank: 'blank cells', dup: 'duplicated rows' };

/**
 * One model's training sets: mean accuracy above and mean predictive signal below, on one axis of the share of rows
 * damaged. The wrong-label sets join in a line from the clean set; other damages stand alone in their own shape.
 */
export const DamageChart = ({ model, sets }) => {
  const [box, W] = useWidth(520);
  const P = { l: 40, r: 28 };
  const maxRate = Math.max(...sets.map((s) => s.rate));
  const x = (rate) => P.l + (rate / maxRate) * (W - P.l - P.r);
  const top = { t: 26, h: 150 };
  const bot = { t: 216, h: 90 };
  const H = bot.t + bot.h + 26;
  const ya = (v) => top.t + (1 - (v - 20) / 45) * top.h;
  const ys = (v) => bot.t + (1 - (v - 500000) / 400000) * bot.h;
  const line = sets.filter((s) => s.damage === 'clean' || s.damage === 'wrong');
  // Tick labels closer than 30px to the one before are left out.
  const rates = [...new Set(sets.map((s) => s.rate))].sort((a, b) => a - b).filter((r, i, all) => i === 0 || x(r) - x(all[i - 1]) >= 30);
  // Blank cells and duplicated rows sit at their own rate; a small nudge apart keeps the two marks from hiding each other.
  const offset = (s) => (s.damage === 'dup' ? 7 : s.damage === 'blank' ? -7 : 0);
  const last = Math.max(...line.map((s) => s.rate));
  const label = (s, value, cy) => {
    // Blank cells share the last rate with the line's end, so their value sits to the left of the square.
    if (s.damage === 'blank') {
      return (
        <text x={x(s.rate) + offset(s) - 9} y={cy + 4} textAnchor="end" fontSize="11" className="fill-ink-secondary">
          {value}
        </text>
      );
    }
    // The line reaches its last point from above, so that point's value goes beneath it.
    const below = s.damage === 'wrong' && s.rate === last;
    const anchor = s.damage === 'clean' || s.damage === 'dup' ? 'middle' : s.rate === last ? 'end' : 'start';
    const dx = anchor === 'start' ? 8 : anchor === 'end' ? -8 : 0;
    return (
      <text x={x(s.rate) + offset(s) + dx} y={below ? cy + 20 : cy - 9} textAnchor={anchor} fontSize="11" className="fill-ink-secondary">
        {value}
      </text>
    );
  };
  return (
    <figure ref={box} className="min-w-0">
      <figcaption className="text-body-sm font-medium text-ink">{model} model</figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-1 block w-full"
        role="img"
        aria-label={`${model} model: ${sets.map((s) => `${DAMAGE_NAME[s.damage]}${s.rate ? ` ${s.rate}%` : ''}, accuracy ${s.accuracy}%, predictive signal ${(s.signal / 1e6).toFixed(3)}`).join('; ')}`}
      >
        <text x={P.l} y={top.t - 2} fontSize="11" className="fill-ink-muted">
          Mean accuracy, %
        </text>
        <Grid W={W} l={P.l} r={P.r} y={ya} ticks={[20, 40, 60]} />
        <polyline points={line.map((s) => `${x(s.rate)},${ya(s.accuracy)}`).join(' ')} fill="none" strokeWidth="2" className={CORAL.stroke} />
        {sets.map((s) => (
          <g key={`a-${s.damage}-${s.rate}`}>
            <Mark damage={s.damage} cx={x(s.rate) + offset(s)} cy={ya(s.accuracy)} className={s.damage === 'wrong' || s.damage === 'clean' ? CORAL.fill : CORAL.stroke} />
            {label(s, s.accuracy.toFixed(1), ya(s.accuracy))}
          </g>
        ))}
        <text x={P.l} y={bot.t - 8} fontSize="11" className="fill-ink-muted">
          Mean predictive signal (AUC)
        </text>
        <Grid W={W} l={P.l} r={P.r} y={ys} ticks={[500000, 700000, 900000]} label={(t) => (t / 1e6).toFixed(3)} />
        <polyline points={line.map((s) => `${x(s.rate)},${ys(s.signal)}`).join(' ')} fill="none" strokeWidth="2" className={TEAL.stroke} />
        {sets.map((s) => (
          <Mark
            key={`s-${s.damage}-${s.rate}`}
            damage={s.damage}
            cx={x(s.rate) + offset(s)}
            cy={ys(s.signal)}
            className={s.damage === 'wrong' || s.damage === 'clean' ? TEAL.fill : TEAL.stroke}
          />
        ))}
        {rates.map((r) => (
          <text key={r} x={x(r)} y={H - 6} textAnchor="middle" fontSize="11" className="fill-ink-muted">
            {r}%
          </text>
        ))}
      </svg>
    </figure>
  );
};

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
