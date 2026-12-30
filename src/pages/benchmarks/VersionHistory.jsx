import { BOARD_VERSIONS } from '../../data/boardVersions.js';
import { versionStage } from '../../data/benchmarks.js';
import { LABELLED } from './boardData.js';
import { ScrollX, STICKY_FIRST, Head } from './parts.jsx';
import RankChart from './RankChart.jsx';
import { rankBy } from './ranks.js';

// How each version ranked the same datasets, after Artificial Analysis's capability comparison:
// the eight known-good and eight known-dirty datasets whose rank moved most from the first
// version to the last, ranked among themselves in every version
const rankIn = (rows, v) => rankBy(rows, (r) => r.history[v]);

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

const TONE = { good: 'ready', dirty: 'serious' };

const COLUMNS = BOARD_VERSIONS.map((v, i) => ({
  version: v.version,
  stage: versionStage(v),
  share: `${v.goodAboveDirtyPct}%`,
  value: (r) => r.history[i],
  show: (r) => r.history[i],
}));

export const VersionRanks = () => (
  <RankChart
    rows={MOVERS.map((r) => ({ ...r, tone: TONE[r.group] }))}
    columns={COLUMNS}
    label={`Rank of ${MOVERS.length} labelled datasets in ${BOARD_VERSIONS.length} versions of the score`}
    detail={(r, column) => `Known ${r.group}. ${column.version}`}
  />
);

/**
 * One row per test, one column per version, each version's status under its
 * name. A cell in bold met the mark set before scoring, where the row has one.
 */
export const VersionTable = ({ caption, rows, versions = BOARD_VERSIONS }) => (
  <ScrollX end>
    <table className={`w-full min-w-[48rem] text-left text-body-sm ${STICKY_FIRST} [&_th[scope=row]]:min-w-[11rem] max-md:[&_th[scope=row]]:w-[11rem] [&_td]:whitespace-nowrap`}>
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
