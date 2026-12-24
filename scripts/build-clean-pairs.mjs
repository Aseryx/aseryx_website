// Writes src/data/cleanPairs.js, one row per graded pair of the clean-against-clean test (tree model), from the
// per-pair table committed beside its report in aseryx_benchmarks. The pick of a pair is the set with the higher
// predictive signal, so which side a pair is drawn on never depends on the models' scores.
//
// Usage: node scripts/build-clean-pairs.mjs [path to aseryx_benchmarks]
// (default ../aseryx_benchmarks, or ASERYX_BENCHMARKS). It fails without writing when its counts differ
// from the report's.
import { createHash } from 'crypto';
import { readFileSync, writeFileSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const benchmarks = resolve(root, process.argv[2] ?? process.env.ASERYX_BENCHMARKS ?? '../aseryx_benchmarks');
const table = JSON.parse(readFileSync(resolve(benchmarks, 'benchmarks/reports/runs/2026-12-16-clean-vs-clean-2/pairs.json'), 'utf8'));

/** The app's reading: 0 to 100 from the AUC in millionths, 0 at chance. */
const points = (ppm) => Math.max(0, 2 * ppm - 1_000_000) / 10_000;

const pairs = table.pairs.map((values) => {
  const p = Object.fromEntries(table.columns.map((column, i) => [column, values[i]]));
  // A pair with no call has no pick: a hash of its name says which set the other is compared with.
  const xFirst = p.called ? p.signal_x_ppm > p.signal_y_ppm : createHash('sha256').update(`${p.x}~${p.y}`).digest()[0] % 2 === 0;
  const [first, second] = xFirst ? ['x', 'y'] : ['y', 'x'];
  const signal = [first, second].map((side) => points(p[`signal_${side}_ppm`]));
  return [
    p.table.replace(/^\d+_/, ''),
    p.kind === 'di' ? 1 : 0,
    p.called ? Number((signal[0] - signal[1]).toFixed(2)) : null,
    Number((p[`model_score_${first}`] - p[`model_score_${second}`]).toFixed(4)),
    Math.round(signal[0]),
    Math.round(signal[1]),
  ];
});

const called = (rows) => rows.filter((r) => r[2] !== null);
const right = (rows) => called(rows).filter((r) => r[3] > 0);
const slices = pairs.filter((r) => r[1]);
const found = [pairs.length, called(pairs).length, right(pairs).length, slices.length, called(slices).length, right(slices).length].join(' ');
if (found !== '220 194 182 18 13 6') {
  console.error(`build-clean-pairs: nothing written. Found ${found}.`);
  process.exit(1);
}

writeFileSync(
  resolve(root, 'src/data/cleanPairs.js'),
  `// Written by scripts/build-clean-pairs.mjs from aseryx_benchmarks
// benchmarks/reports/runs/2026-12-16-clean-vs-clean-2/pairs.json (R-2026-12-16-3). One row per graded pair, tree model:
// [table, natural slice (1) or not, how much higher the pick's predictive signal is in points (null: no call),
//  the pick's model score minus the other's, the pick's predictive signal, the other's].
export default [
${pairs.map((r) => `  ${JSON.stringify(r)},`).join('\n')}
];
`,
);
console.log(`build-clean-pairs: ${pairs.length} pairs, ${right(pairs).length} of ${called(pairs).length} picks right`);
