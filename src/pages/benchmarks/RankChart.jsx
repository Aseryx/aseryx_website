import { useState } from 'react';
import { BAND_COLOR } from '../../components/benchmarks/bandColor.js';
import { ScrollX, tipAt, Tip } from './parts.jsx';
import { clip } from './format.js';
import { placeBy } from './ranks.js';

const VR = { W: 960, top: 100, row: 34, l: 250, r: 64 };

const vry = (slot) => VR.top + slot * VR.row + VR.row / 2;

/**
 * Datasets ranked among themselves in every column, one line each. A row is { key, name, tone }, tone a band of bandColor.js;
 * a column is { version, stage, share, value(row), show(row) }: the rank follows value, the tip shows show and detail(row, column).
 */
const RankChart = ({ rows, columns, label, detail }) => {
  const [on, setOn] = useState(null);
  const [tip, setTip] = useState(null);
  const vrx = (c) => VR.l + (c * (VR.W - VR.l - VR.r)) / (columns.length - 1);
  const places = columns.map((column) => placeBy(rows, column.value));
  const H = VR.top + rows.length * VR.row + 12;
  // The dataset under the pointer is drawn last, so its line runs over the others
  const order = on ? [...rows.filter((r) => r.key !== on), rows.find((r) => r.key === on)] : rows;
  return (
    // Starts at the left edge, so the dataset names are in view first.
    <ScrollX>
      <div className="relative min-w-[44rem]">
        <svg viewBox={`0 0 ${VR.W} ${H}`} className="block w-full" role="img" aria-label={label}>
          {rows.map((r, slot) => (
            <line key={r.key} x1={VR.l} x2={VR.W - VR.r} y1={vry(slot)} y2={vry(slot)} className="stroke-border" />
          ))}
          {columns.map((v, c) => (
            <g key={v.version}>
              <text x={vrx(c)} y={VR.top - 52} textAnchor="middle" fontSize="13" fontWeight="600" className="fill-ink">
                {v.version}
              </text>
              <text x={vrx(c)} y={VR.top - 36} textAnchor="middle" fontSize="11" className="fill-ink-muted">
                {v.stage}
              </text>
              <text x={vrx(c)} y={VR.top - 16} textAnchor="middle" fontSize="12" fontWeight="600" className="fill-ink">
                {v.share}
              </text>
            </g>
          ))}
          {order.map((r) => {
            const color = BAND_COLOR[r.tone];
            const pts = places.map((col, c) => [vrx(c), vry(col.get(r.key).slot)]);
            const d = pts.reduce((path, [x, y], i) => {
              if (i === 0) return `M${x} ${y}`;
              const [px, py] = pts[i - 1];
              const mx = (px + x) / 2;
              return `${path}C${mx} ${py} ${mx} ${y} ${x} ${y}`;
            }, '');
            const lit = on === r.key;
            return (
              <g
                key={r.key}
                opacity={on && !lit ? 0.2 : 1}
                onPointerEnter={() => setOn(r.key)}
                onPointerLeave={() => {
                  setOn(null);
                  setTip(null);
                }}
              >
                <path d={d} fill="none" stroke="transparent" strokeWidth="16" />
                <path d={d} fill="none" strokeWidth={lit ? 3 : 2} className={color.stroke} />
                <text x={VR.l - 22} y={pts[0][1] + 4} textAnchor="end" fontSize="12" className={lit ? 'fill-ink' : 'fill-ink-secondary'}>
                  {clip(r.name, 32)}
                </text>
                {pts.map(([x, y], c) => {
                  const { rank } = places[c].get(r.key);
                  return (
                    <g
                      key={columns[c].version}
                      onPointerEnter={() =>
                        setTip({
                          value: columns[c].show(r),
                          name: r.name,
                          detail: `${detail(r, columns[c])}: rank ${rank} of ${rows.length}`,
                          style: tipAt(x, y, VR.W, H),
                        })
                      }
                    >
                      <circle cx={x} cy={y} r="12" className="fill-card" />
                      <circle cx={x} cy={y} r="10" className={color.fill} />
                      <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="600" className={color.num}>
                        {rank}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
        {tip && <Tip {...tip} />}
      </div>
    </ScrollX>
  );
};

export default RankChart;
