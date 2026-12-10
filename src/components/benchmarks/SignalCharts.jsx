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
 * One model's training sets: mean accuracy above and mean label signal below, on one axis of the share of rows
 * damaged. The wrong-label sets join in a line from the clean set; other damages stand alone in their own shape.
 */
export const DamageChart = ({ model, sets }) => {
  const [box, W] = useWidth(520);
  const P = { l: 40, r: sets.some((s) => s.damage === 'dup') ? 60 : 24 };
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
  const offset = (s) => (s.damage === 'dup' ? 40 : s.damage === 'blank' ? 18 : 0);
  const last = Math.max(...line.map((s) => s.rate));
  const label = (s, value, cy) => {
    const below = s.damage === 'blank';
    const anchor = s.damage === 'clean' || s.damage === 'blank' || s.damage === 'dup' ? 'middle' : s.rate === last ? 'end' : 'start';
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
        aria-label={`${model} model: ${sets.map((s) => `${DAMAGE_NAME[s.damage]}${s.rate ? ` ${s.rate}%` : ''}, accuracy ${s.accuracy}%, label signal ${s.signal}`).join('; ')}`}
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
          Mean label signal, thousand ppm
        </text>
        <Grid W={W} l={P.l} r={P.r} y={ys} ticks={[500000, 700000, 900000]} label={(t) => t / 1000} />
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
