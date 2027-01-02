// Writes src/data/signalRanks.js, the "Rank by version" chart of the Benchmarks page, from the record committed beside its
// report in aseryx_benchmarks: how often each version's reading ordered two datasets as the models trained on them did, and
// the readings of the eight datasets that train the strongest models and the eight that train the weakest.
//
// Usage: node scripts/build-signal-ranks.mjs [path to aseryx_benchmarks]
// (default ../aseryx_benchmarks, or ASERYX_BENCHMARKS). It fails without writing when its counts differ
// from the report's, or when a dataset is not on the board.
import { readFileSync, writeFileSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import BOARD_ROWS from '../src/data/readinessBoard.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const benchmarks = resolve(root, process.argv[2] ?? process.env.ASERYX_BENCHMARKS ?? '../aseryx_benchmarks');
const record = JSON.parse(readFileSync(resolve(benchmarks, 'benchmarks/reports/runs/2026-12-29-rank-by-version.json'), 'utf8'));

const SHOWN = 8;
// Each version with the reading it is drawn by: readiness up to 0.12, then the signal of the engine that shipped it.
const COLUMNS = [
  ...['0.6', '0.7', '0.8', '0.9', '0.10', '0.11', '0.12'].map((version) => ({ version, reading: 'readiness', from: `readiness ${version}` })),
  { version: '0.13', reading: 'signal', from: 'signal v0.18.2' },
  { version: '0.14', reading: 'signal', from: 'signal v0.20.0' },
];

const percent = (share) => Number((100 * share).toFixed(1));
const pool = (name) => record.pools[name].tree;
const share = (name, from) => {
  const r = pool(name).readings[from];
  return { share: percent(r.share), low: percent(r.low), high: percent(r.high) };
};
const reading = (t, { version, reading: kind, from }) => (kind === 'readiness' ? t.readiness[version] : t.signal[from.replace('signal ', '')]);

const tables = record.tables.filter((t) => t.task === 'binary' && t.readiness).sort((a, b) => b.tree - a.tree);
const shown = [...tables.slice(0, SHOWN), ...tables.slice(-SHOWN)];
const columns = COLUMNS.map((c) => ({ version: c.version, reading: c.reading, ...share('binary, in the corpus', c.from) }));
const all = pool('binary, in the corpus');
const middle = pool('not shown in the chart');
const middleShare = share('not shown in the chart', 'signal v0.20.0');

/** The share again from the tables' own readings: 1 in the model's order, a half for a tied reading. */
const recount = (column) => {
  let sum = 0;
  let pairs = 0;
  tables.forEach((a, i) =>
    tables.slice(i + 1).forEach((b) => {
      if (a.tree === b.tree) return;
      const gap = reading(a, column) - reading(b, column);
      sum += gap > 0 ? 1 : gap === 0 ? 0.5 : 0;
      pairs += 1;
    }),
  );
  return percent(sum / pairs);
};

const found = [tables.length, all.tables, all.pairs, middle.tables, middle.pairs, middleShare.share, middleShare.low, middleShare.high].join(' ');
const shares = columns.map((c) => c.share).join(' ');
const problems = [];
if (found !== '29 29 406 13 78 65.4 45.2 84.9') problems.push(`counts ${found}`);
if (shares !== '57.8 39.4 44.6 44.6 45 45.4 45.4 88.4 88.4') problems.push(`shares ${shares}`);
if (COLUMNS.map(recount).join(' ') !== shares) problems.push(`shares counted from the tables ${COLUMNS.map(recount).join(' ')}`);
const board = new Set(BOARD_ROWS.map((r) => r.key));
for (const t of shown) if (!board.has(t.table)) problems.push(`${t.table} is not on the board`);
if (problems.length) {
  console.error(`build-signal-ranks: nothing written.\n${problems.map((p) => `  ${p}`).join('\n')}`);
  process.exit(1);
}

const rows = shown.map((t, i) => [t.table, i < SHOWN ? 'strong' : 'weak', COLUMNS.map((c) => reading(t, c)), t.tree]);
const line = (c) => `  { version: '${c.version}', reading: '${c.reading}', share: ${c.share}, low: ${c.low}, high: ${c.high} },`;
writeFileSync(
  resolve(root, 'src/data/signalRanks.js'),
  `// Written by scripts/build-signal-ranks.mjs from aseryx_benchmarks
// benchmarks/reports/runs/2026-12-29-rank-by-version.json. Run it again after the record changes; do not edit by hand.

/** Each version, the reading it is drawn by, and how often that reading put two datasets in the trained models' order (%, 95% interval). */
export const RANK_VERSIONS = [
${columns.map(line).join('\n')}
];

/** The datasets behind the shares, and predictive signal's share (0.14) on those the chart leaves out. */
export const RANK_POOL = { datasets: ${all.tables}, pairs: ${all.pairs}, middle: { datasets: ${middle.tables}, share: ${middleShare.share}, low: ${middleShare.low}, high: ${middleShare.high} } };

/** The datasets shown, strongest model first: [board key, the model it trains, its reading in each version (readiness, or the signal's AUC in millionths), the model's AUC]. */
export const RANK_ROWS = [
${rows.map((r) => `  ${JSON.stringify(r)},`).join('\n')}
];
`,
);
console.log(`build-signal-ranks: ${rows.length} of ${tables.length} datasets, ${columns.length} versions`);
