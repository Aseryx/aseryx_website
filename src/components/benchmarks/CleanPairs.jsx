import { useState } from 'react';
import PAIRS from '../../data/cleanPairs.js';
import { Tip, tipAt } from '../../pages/benchmarks/parts.jsx';
import { BAND_COLOR, SIGNAL_COLOR } from './bandColor.js';
import { useWidth } from './useWidth.js';

const X_MAX = 100;
const Y_MAX = 0.5;
const UNCALLED = PAIRS.filter((p) => p[2] === null);

/** A square-root scale from zero: small differences, where most pairs are, get more room than large ones. */
const stretch = (v, max) => Math.sign(v) * Math.sqrt(Math.abs(v) / max);

const shape = (slice, cx, cy) => (slice ? `M${cx},${cy - 6}L${cx + 6},${cy}L${cx},${cy + 6}L${cx - 6},${cy}Z` : `M${cx - 4},${cy}a4,4 0 1,0 8,0a4,4 0 1,0 -8,0Z`);

const tone = (p) => (p[2] === null ? 'fill-card stroke-ink-muted' : `${p[3] > 0 ? SIGNAL_COLOR.fill : BAND_COLOR.serious.fill} stroke-card`);

/**
 * Every graded pair of clean training sets as one mark. The pick is the set with the higher predictive signal:
 * across, how much higher its signal is; up, how much better or worse the model trained on it scores.
 */
const CleanPairs = () => {
  const [box, W] = useWidth(960);
  const [at, setAt] = useState(null);
  const narrow = W < 560;
  const H = narrow ? 380 : 480;
  const P = { l: 40, r: 12, t: 52, b: 40 };
  const strip = narrow ? 46 : 84;
  const left = P.l + strip + 16;
  const x = (v) => left + stretch(v, X_MAX) * (W - left - P.r);
  const y = (v) => P.t + ((1 - stretch(v, Y_MAX)) / 2) * (H - P.t - P.b);
  // Pairs with no call spread sideways by their place in the list, so marks at one height stay apart.
  const marks = PAIRS.map((p) => ({ p, cx: p[2] === null ? P.l + strip * (0.3 + 0.2 * (UNCALLED.indexOf(p) % 3)) : x(p[2]), cy: y(p[3]) }));
  const xTicks = narrow ? [0, 5, 20, 50] : [0, 2, 5, 10, 20, 35, 50, 80];
  const yTicks = [-0.4, -0.2, -0.05, 0, 0.05, 0.2, 0.4];

  const nearest = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const py = ((e.clientY - r.top) / r.height) * H;
    let best = null;
    let d = 18 ** 2;
    marks.forEach((m, i) => {
      const q = (m.cx - px) ** 2 + (m.cy - py) ** 2;
      if (q < d) [best, d] = [i, q];
    });
    setAt(best);
  };

  const hover = at === null ? null : marks[at];
  const text = (content, tx, ty, anchor = 'start', className = 'fill-ink-muted', size = 11) => (
    <text x={tx} y={ty} textAnchor={anchor} fontSize={size} className={className}>
      {content}
    </text>
  );

  return (
    <div ref={box} className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block w-full"
        role="img"
        aria-label={`${PAIRS.length} pairs of clean training sets. The set with more predictive signal trained the better model in ${PAIRS.filter((p) => p[2] !== null && p[3] > 0).length} and the worse in ${PAIRS.filter((p) => p[2] !== null && p[3] < 0).length}; ${UNCALLED.length} had no call.`}
        onPointerMove={nearest}
        onPointerDown={nearest}
        onPointerLeave={() => setAt(null)}
      >
        <rect x={P.l} y={P.t} width={strip} height={H - P.t - P.b} className="fill-muted" opacity="0.5" />
        {text('Model score, pick minus the other', 0, 12, 'start', 'fill-ink-secondary', 12)}
        {text('No call', P.l + strip / 2, P.t - 16, 'middle', 'fill-ink-secondary', 12)}
        {text(UNCALLED.length, P.l + strip / 2, P.t - 3, 'middle')}
        {yTicks.map((t) => (
          <g key={`y${t}`}>
            <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} className={t === 0 ? 'stroke-ink-muted' : 'stroke-border-light'} />
            {text(t > 0 ? `+${t}` : t, P.l - 6, y(t) + 4, 'end')}
          </g>
        ))}
        {xTicks.map((t) => (
          <g key={`x${t}`}>
            <line x1={x(t)} x2={x(t)} y1={P.t} y2={H - P.b} className="stroke-border-light" />
            {text(t, x(t), H - P.b + 16, 'middle')}
          </g>
        ))}
        {text('Right', W - P.r, y(0) - 7, 'end', 'fill-ink-secondary', 12)}
        {text('Wrong', W - P.r, y(0) + 16, 'end', 'fill-ink-secondary', 12)}
        {text(narrow ? 'Higher signal by, square-root scale' : 'How much higher the pick’s predictive signal is, square-root scale', (left + W - P.r) / 2, H - 4, 'middle', 'fill-ink-secondary', 12)}
        {marks.map((m, i) => (
          <path key={i} d={shape(m.p[1], m.cx, m.cy)} strokeWidth={m.p[2] === null ? 1.5 : 1} className={tone(m.p)} />
        ))}
        {hover && <circle cx={hover.cx} cy={hover.cy} r="8" fill="none" strokeWidth="1.5" className="stroke-ink" />}
      </svg>
      {hover && (
        <Tip
          value={hover.p[0]}
          name={`${hover.p[2] === null ? 'No call' : hover.p[3] > 0 ? 'Picked right' : 'Picked wrong'}${hover.p[1] ? ' (a slice of the table)' : ''}`}
          detail={`Signal ${hover.p[4]} against ${hover.p[5]}; model score ${hover.p[3] > 0 ? '+' : ''}${hover.p[3].toFixed(3)}`}
          style={tipAt(hover.cx, hover.cy, W, H)}
        />
      )}
    </div>
  );
};

export default CleanPairs;
