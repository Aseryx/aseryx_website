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
          Mean label signal (AUC)
        </text>
        <Grid W={W} l={P.l} r={P.r} y={ys} ticks={[500000, 700000, 900000]} label={(t) => (t / 1e6).toFixed(1)} />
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

/** For each model, the rank agreement of the score and of label signal with the model's accuracy, on 0 to 1. */
export const RankDots = ({ rows }) => {
  const [box, W] = useWidth(520);
  const P = { l: 52, r: 24, t: 14 };
  const row = 46;
  const H = P.t + rows.length * row + 22;
  const x = (v) => P.l + v * (W - P.l - P.r);
  return (
    <div ref={box} className="min-w-0">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={rows.map((r) => `${r.model}: readiness ${r.score}, label signal ${r.signal}`).join('; ')}>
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

/** For each kind of damage, how often the score and label signal order damaged copies as the model does; 50% is chance. */
export const AgreementDots = ({ rows }) => {
  const [box, W] = useWidth(520);
  const P = { l: 120, r: 36, t: 8 };
  const row = 34;
  const H = P.t + rows.length * row + 22;
  const x = (v) => P.l + ((v - 40) / 60) * (W - P.l - P.r);

  return (
    <div ref={box} className="min-w-0">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={rows.map((r) => `${r.damage}: readiness ${r.score}%, label signal ${r.signal ?? 'no pairs'}`).join('; ')}>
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
                <text x={x(r.score) + 10} y={cy + 4} fontSize="11" className="fill-ink-muted">
                  {r.score.toFixed(1)}; label signal: no pairs
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const Cells = ({ n, filled, className, size = 'h-3 w-3' }) => (
  <ul className="mt-3 flex flex-wrap gap-[3px]" aria-hidden="true">
    {Array.from({ length: n }, (_, i) => (
      <li key={i} className={`${size} rounded-[2px] ${i < filled ? className : 'border border-border'}`} />
    ))}
  </ul>
);

const Cell = ({ count, of, text, cells }) => (
  <div className="rounded-xl border border-border-light p-4">
    <p className="text-body-sm text-ink-secondary">
      <span className="text-heading-lg font-semibold tabular-nums text-ink">
        {count} of {of}
      </span>{' '}
      {text}
    </p>
    {cells}
  </div>
);

/** Where "one column predicts the label" was shown: on tables built for the test, with and without a planted copy of the label, and on real files. */
export const SeparationMatrix = ({ planted, clean, realFiles, pairSides }) => (
  <div className="grid gap-6 sm:grid-cols-2">
    <div className="space-y-3">
      <p className="text-body-sm font-medium text-ink">Tables built for the test</p>
      <Cell count={planted.flagged} of={planted.of} text="with a planted copy of the label: caught" cells={<Cells n={planted.of} filled={planted.flagged} className={TEAL.bg} />} />
      <Cell count={clean.flagged} of={clean.of} text="the same tables, clean: flagged" cells={<Cells n={clean.of} filled={clean.flagged} className={CORAL.bg} />} />
    </div>
    <div className="space-y-3">
      <p className="text-body-sm font-medium text-ink">Real files</p>
      <Cell
        count={realFiles.flagged}
        of={realFiles.of}
        text="files in the census: flagged"
        cells={
          <>
            {/* On narrow screens a single bar stands in for the grid of every file. */}
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-border sm:hidden" aria-hidden="true">
              <div className="h-full bg-ink-secondary" style={{ width: `${(realFiles.flagged / realFiles.of) * 100}%` }} />
            </div>
            <div className="hidden sm:block">
              <Cells n={realFiles.of} filled={realFiles.flagged} className="bg-ink-secondary" size="h-1.5 w-1.5" />
            </div>
          </>
        }
      />
      <Cell count={pairSides.flagged} of={pairSides.of} text="CleanML table sides: flagged" cells={<Cells n={pairSides.of} filled={pairSides.flagged} className={CORAL.bg} />} />
    </div>
  </div>
);
