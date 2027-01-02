import { TRAINING_SETS } from '../../data/layerTests.js';
import { SIGNAL_COLOR } from './bandColor.js';
import { signalPoints } from './signalReading.js';
import { useWidth } from './useWidth.js';

const P = { l: 34, r: 16, t: 14, h: 240 };
const H = P.t + P.h + 44;
const RATES = [0, 5, 15, 30, 60, 80];

const wrongLabelSets = (model) => TRAINING_SETS.find((t) => t.model === model).sets.filter((s) => s.damage === 'clean' || s.damage === 'wrong');

// Each model's accuracy, with the side of the line its values are written on.
const MODELS = [
  { name: '9B', below: () => false, tone: { bg: 'bg-ink', fill: 'fill-ink', stroke: 'stroke-ink' } },
  { name: '1.7B', below: () => true, tone: { bg: 'bg-ink-muted', fill: 'fill-ink-muted', stroke: 'stroke-ink-muted' } },
].map((m) => ({ ...m, points: wrongLabelSets(m.name).map((s) => ({ rate: s.rate, value: s.accuracy })) }));

// The two models trained on the same sets, so each share of wrong labels has one signal.
const SIGNAL = [...new Map(MODELS.flatMap((m) => wrongLabelSets(m.name)).map((s) => [s.rate, signalPoints(s.signal)]))]
  .map(([rate, value]) => ({ rate, value }))
  .sort((a, b) => a.rate - b.rate);

/** Lines of one measure against the share of wrong labels, with every point's value beside it. */
const Panel = ({ title, lines, range, ticks, format }) => {
  const [box, W] = useWidth(520);
  // The values at 0% sit left of their points, clear of the lines that leave them.
  const x = (rate) => P.l + 38 + (rate / 80) * (W - P.l - P.r - 38);
  const y = (v) => P.t + (1 - (v - range[0]) / (range[1] - range[0])) * P.h;
  const rates = RATES.filter((r, i) => i === 0 || x(r) - x(RATES[i - 1]) >= 26);
  return (
    <figure ref={box} className="min-w-0">
      <figcaption className="flex flex-wrap items-center gap-x-4 text-body-sm font-medium text-ink">
        {title}
        {lines
          .filter((l) => l.name)
          .map((l) => (
            <span key={l.name} className="flex items-center gap-1.5 font-normal text-ink-secondary">
              <span className={`h-2.5 w-2.5 rounded-full ${l.tone.bg}`} aria-hidden="true" />
              {l.name} model
            </span>
          ))}
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-2 block w-full"
        role="img"
        aria-label={`${title}. ${lines.map((l) => `${l.name ? `${l.name} model: ` : ''}${l.points.map((p) => `${p.rate}% wrong labels ${format(p.value)}`).join(', ')}`).join('; ')}`}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} className="stroke-border-light" />
            <text x={P.l - 6} y={y(t) + 4} textAnchor="end" fontSize="11" className="fill-ink-muted">
              {t}
            </text>
          </g>
        ))}
        {lines.map((l) => (
          <g key={l.name ?? 'signal'}>
            <polyline points={l.points.map((p) => `${x(p.rate)},${y(p.value)}`).join(' ')} fill="none" strokeWidth="2" className={l.tone.stroke} />
            {l.points.map((p, i) => (
              <g key={p.rate}>
                <circle cx={x(p.rate)} cy={y(p.value)} r="4.5" strokeWidth="2" className={`${l.tone.fill} stroke-card`} />
                <text
                  x={x(p.rate) - (i === 0 ? 9 : 0)}
                  y={i === 0 ? y(p.value) + 4 : l.below(i) ? y(p.value) + 19 : y(p.value) - 10}
                  textAnchor={i === 0 || i === l.points.length - 1 ? 'end' : 'middle'}
                  fontSize="12"
                  className="fill-ink"
                >
                  {format(p.value)}
                </text>
              </g>
            ))}
          </g>
        ))}
        {rates.map((r) => (
          <text key={r} x={x(r)} y={P.t + P.h + 20} textAnchor="middle" fontSize="11" className="fill-ink-muted">
            {r}%
          </text>
        ))}
        <text x={(P.l + W - P.r) / 2} y={H - 4} textAnchor="middle" fontSize="12" className="fill-ink-secondary">
          Share of labels that are wrong
        </text>
      </svg>
    </figure>
  );
};

/** As the share of wrong labels rises: each model's accuracy, and the training sets' predictive signal. */
const WrongLabels = () => (
  <div className="grid gap-8 md:grid-cols-2">
    <Panel title="Model accuracy, %" lines={MODELS} range={[20, 65]} ticks={[20, 40, 60]} format={(v) => v.toFixed(1)} />
    <Panel
      title="Predictive signal, 0 to 100"
      lines={[{ points: SIGNAL, below: (i) => i % 2 === 1, tone: SIGNAL_COLOR }]}
      range={[0, 100]}
      ticks={[0, 50, 100]}
      format={String}
    />
  </div>
);

export default WrongLabels;
