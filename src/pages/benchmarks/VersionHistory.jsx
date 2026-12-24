import { BOARD_VERSIONS } from '../../data/boardVersions.js';
import { BAND_COLOR } from '../../components/benchmarks/bandColor.js';
import { useState } from 'react';
import { versionStage } from '../../data/benchmarks.js';
import { LABELLED } from './boardData.js';
import { ScrollX, tipAt, Tip, STICKY_FIRST, Head } from './parts.jsx';
import { clip } from './format.js';

// How each version ranked the same datasets, after Artificial Analysis's capability comparison:
// the eight known-good and eight known-dirty datasets whose rank moved most from the first
// version to the last, ranked among themselves in every version
const rankIn = (rows, v) => new Map(rows.map((r) => [r.key, 1 + rows.filter((o) => o.history[v] > r.history[v]).length]));

export const MOVERS = (() => {
  const first = rankIn(LABELLED, 0);
  const last = rankIn(LABELLED, BOARD_VERSIONS.length - 1);
  const moved = (r) => Math.abs(first.get(r.key) - last.get(r.key));
  const pick = (group) =>
    LABELLED.filter((r) => r.group === group)
      .sort((a, b) => moved(b) - moved(a) || a.name.localeCompare(b.name))
      .slice(0, 8);
  return [...pick('good'), ...pick('dirty')];
})();

// Per version, each dataset's row (ties in name order) and rank (ties share it)
const MOVER_RANKS = BOARD_VERSIONS.map((_, v) => {
  const order = [...MOVERS].sort((a, b) => b.history[v] - a.history[v] || a.name.localeCompare(b.name));
  const rank = rankIn(MOVERS, v);
  return new Map(order.map((r, slot) => [r.key, { slot, rank: rank.get(r.key) }]));
});

const LINE = { good: BAND_COLOR.ready, dirty: BAND_COLOR.serious };

const VR = { W: 960, top: 100, row: 34, l: 250, r: 64 };

const vrx = (c) => VR.l + (c * (VR.W - VR.l - VR.r)) / (BOARD_VERSIONS.length - 1);

const vry = (slot) => VR.top + slot * VR.row + VR.row / 2;

export const VersionRanks = () => {
  const [on, setOn] = useState(null);
  const [tip, setTip] = useState(null);
  const H = VR.top + MOVERS.length * VR.row + 12;
  // The dataset under the pointer is drawn last, so its line runs over the others
  const order = on ? [...MOVERS.filter((r) => r.key !== on), MOVERS.find((r) => r.key === on)] : MOVERS;
  return (
    // Starts at the left edge, so the dataset names are in view first.
    <ScrollX>
      <div className="relative min-w-[44rem]">
        <svg
          viewBox={`0 0 ${VR.W} ${H}`}
          className="block w-full"
          role="img"
          aria-label={`Rank of ${MOVERS.length} labelled datasets in ${BOARD_VERSIONS.length} versions of the score`}
        >
          {MOVERS.map((r, slot) => (
            <line key={r.key} x1={VR.l} x2={VR.W - VR.r} y1={vry(slot)} y2={vry(slot)} className="stroke-border" />
          ))}
          {BOARD_VERSIONS.map((v, c) => (
            <g key={v.version}>
              <text x={vrx(c)} y={VR.top - 52} textAnchor="middle" fontSize="13" fontWeight="600" className="fill-ink">
                {v.version}
              </text>
              <text x={vrx(c)} y={VR.top - 36} textAnchor="middle" fontSize="11" className="fill-ink-muted">
                {versionStage(v)}
              </text>
              <text x={vrx(c)} y={VR.top - 16} textAnchor="middle" fontSize="12" fontWeight="600" className="fill-ink">
                {v.goodAboveDirtyPct}%
              </text>
            </g>
          ))}
          {order.map((r) => {
            const color = LINE[r.group];
            const pts = MOVER_RANKS.map((col, c) => [vrx(c), vry(col.get(r.key).slot)]);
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
                  const { rank } = MOVER_RANKS[c].get(r.key);
                  return (
                    <g
                      key={BOARD_VERSIONS[c].version}
                      onPointerEnter={() =>
                        setTip({
                          value: r.history[c],
                          name: r.name,
                          detail: `Known ${r.group}. ${BOARD_VERSIONS[c].version}: rank ${rank} of ${MOVERS.length}`,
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

/**
 * One row per test, one column per version, each version's status under its
 * name. A cell in bold met the mark set before scoring, where the row has one.
 */
export const VersionTable = ({ caption, rows, versions = BOARD_VERSIONS }) => (
  <ScrollX end>
    <table className={`w-full min-w-[48rem] text-left text-body-sm ${STICKY_FIRST} [&_th[scope=row]]:min-w-[11rem] [&_td]:whitespace-nowrap`}>
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="border-b border-ink">
          <Head>Test</Head>
          {versions.map((v) => (
            <th key={v.version} scope="col" className="pb-3 pr-4 text-right font-normal">
              <span className="block text-body-sm font-semibold text-ink">{v.version}</span>
              <span className="block text-table-head uppercase text-ink-muted">{versionStage(v)}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.label} className="border-b border-border align-top">
            <th scope="row" className="py-3 pr-4 font-normal">
              <span className="block text-ink">{r.label}</span>
              {r.detail && <span className="block text-ink-muted">{r.detail}</span>}
            </th>
            {versions.map((v, c) => [v, r.cells[c] ?? '—', c]).map(([v, cell, c]) => (
              <td
                key={v.version}
                className={`py-3 pr-4 text-right tabular-nums ${r.met?.[c] ? 'font-semibold text-ink' : 'text-ink-secondary'}`}
              >
                {cell}
                {r.met?.[c] && <span className="sr-only">, met</span>}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </ScrollX>
);
