// Writes src/data/heldoutFiles.js, one row per good or dirty file of held-out sets 10, 12 and 13 with the score
// of the version each published share comes from, read from the public per-file tables in aseryx_research.
//
// Usage: node scripts/build-heldout-files.mjs [path to aseryx_research]
// (default ../aseryx_research, or ASERYX_RESEARCH). It fails without writing when a share differs from the
// published one.
import { readFileSync, writeFileSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const research = resolve(root, process.argv[2] ?? process.env.ASERYX_RESEARCH ?? '../aseryx_research');

// Each set's score column, the rows its published share counts, and that share in percent.
const SETS = [
  { set: 10, version: '0.11', score: 'v11_0', name: 'dataset', counts: (r) => r.outcome === 'kept' && r.part !== 'C', published: 58.3 },
  { set: 12, version: '0.13.1', score: 'score_v13_1', name: 'title', counts: (r) => r.status !== 'excluded' && r.part === 'A', published: 59.1 },
  { set: 13, version: '0.13.2', score: 'score_0_13_2', name: 'title', counts: (r) => r.status === 'scored', published: 57.7 },
];

/** Comma-separated rows with quoted fields, as objects keyed by the header. */
const parse = (text) => {
  const rows = [[]];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') field += text[++i];
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',' || c === '\n') {
      rows[rows.length - 1].push(field.replace(/\r$/, ''));
      field = '';
      if (c === '\n') rows.push([]);
    } else field += c;
  }
  const [head, ...body] = rows.filter((r) => r.length > 1);
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
};

const sets = SETS.map((s) => {
  const files = parse(readFileSync(resolve(research, `heldout${s.set}/files.csv`), 'utf8'))
    .filter((r) => s.counts(r) && r[s.score] !== '')
    .map((r) => [r.id, r[s.name], r.label, Number(r[s.score])]);
  const good = files.filter((f) => f[2] === 'good');
  const dirty = files.filter((f) => f[2] === 'dirty');
  const above = good.reduce((n, g) => n + dirty.reduce((m, d) => m + (g[3] > d[3] ? 1 : g[3] === d[3] ? 0.5 : 0), 0), 0);
  const share = Number(((100 * above) / (good.length * dirty.length)).toFixed(1));
  if (share !== s.published) {
    console.error(`build-heldout-files: nothing written. Set ${s.set}: ${share}, published ${s.published}.`);
    process.exit(1);
  }
  return { set: s.set, version: s.version, share, good: good.length, dirty: dirty.length, files };
});

writeFileSync(
  resolve(root, 'src/data/heldoutFiles.js'),
  `// Written by scripts/build-heldout-files.mjs from aseryx_research heldout10, heldout12 and heldout13 files.csv.
// Each file: [id, name, known good or dirty, readiness under the set's version].
export default [
${sets.map((s) => `  { set: ${s.set}, version: '${s.version}', share: ${s.share}, good: ${s.good}, dirty: ${s.dirty}, files: [\n${s.files.map((f) => `    ${JSON.stringify(f)},`).join('\n')}\n  ] },`).join('\n')}
];
`,
);
console.log(sets.map((s) => `set ${s.set}: ${s.good} good, ${s.dirty} dirty, ${s.share}%`).join('; '));
