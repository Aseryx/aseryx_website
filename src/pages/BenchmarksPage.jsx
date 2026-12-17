import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, Search } from 'lucide-react';
import PageLayout from '../components/layout/PageLayout.jsx';
import PageHero from '../components/common/PageHero.jsx';
import Section from '../components/common/Section.jsx';
import SectionHeader from '../components/common/SectionHeader.jsx';
import Button from '../components/common/Button.jsx';
import Card from '../components/common/Card.jsx';
import CtaButton from '../components/common/CtaButton.jsx';
import PageClose from '../components/common/PageClose.jsx';
import { BANDS, CHECKS, METHOD, bandOf, versionStage } from '../data/benchmarks.js';
import BOARD_ROWS, { BOARD, BOARD_FIELDS, BOARD_MARKS, BOARD_PAIRS } from '../data/readinessBoard.js';
import { BOARD_HISTORY, BOARD_VERSIONS } from '../data/boardVersions.js';
import { BOARD_PREDICTIVE_SIGNAL } from '../data/boardPredictiveSignal.js';
import { signalReading } from '../components/benchmarks/signalReading.js';
import { ATTACK_CASES, HELDOUT7_PAIRS, HELDOUT8_PAIRS, HELDOUT8_REBUILT, HELDOUT8_REGISTERED, HELDOUT9, HELDOUT_LATER, PROOFS, STABILITY } from '../data/versionTests.js';
import { BRIDGE, DAMAGE_AGREEMENT, LAYER1, RANK_AGREEMENT, RELEASES, RELEASE_PAGE, SELECTION, SEPARATION, SIGNAL_BANDS, TRAINING_SETS } from '../data/layerTests.js';
import { BAND_COLOR, tone } from '../components/benchmarks/bandColor.js';
import AttackGrid from '../components/benchmarks/AttackGrid.jsx';
import { MarkIntervals, SetLines, StabilityGrid } from '../components/benchmarks/HeldoutCharts.jsx';
import { AgreementDots, DamageChart, RankDots, SeparationBars } from '../components/benchmarks/SignalCharts.jsx';
import { GainRows, HeadroomStrip } from '../components/benchmarks/SelectionCharts.jsx';
import ReadingPanel from '../components/benchmarks/ReadingPanel.jsx';
import VersionDots from '../components/benchmarks/VersionDots.jsx';
import { NEW_TAB } from '../utils/links.js';
import { usePageMeta } from '../hooks/usePageMeta.jsx';
import { PAGE_META } from '../config/pageMeta.js';

/**
 * Benchmarks: how we test the appraisal. The page opens with both readings and the two research releases (Zenodo DOIs),
 * a summary card for each layer with a jump link, and the two-readings bridge; then the training data results (what choosing
 * training rows by predictive signal gained over a random choice, and where there was nothing to gain). Then one band per layer.
 * Layer 1, readiness (the proven score): the board by band, the cleaning pairs, the attack cases and the held-out sets,
 * with the dot map, the rank chart, the size chart and the past versions' tables behind one expander. Layer 2, signal:
 * what damage costs a fine-tuned model and what predictive signal sees, which reading ranks the training sets as the model
 * does, agreement by damage with the pairs each reading was graded on, and whether one column predicts the label. Then a
 * lookup of every dataset on the Dataset Readiness Board, how the score works, how each test is run, the dated results
 * and what comes next. The chart components live in src/components/benchmarks/. The market benchmark waits at
 * /benchmarks/market-mock (dev only) for a fair sample.
 *
 * Ids meant to be linked from outside the page, so they stay as they are:
 * #heldout9, #intervals, #heldout8, #how-we-test, #registration, #gate,
 * #proofs, #replication, #record, #limits, #changelog, #lookup and #method.
 * A link to one inside a closed expander opens it.
 *
 * The board's own caveat holds throughout: its rules were tuned on these
 * files, so this is calibration, not proof on data the score has never seen.
 * Colour means band, or known good (teal) against known dirty (coral)
 * (src/components/benchmarks/bandColor.js).
 */

const fmt = (n) => n.toLocaleString('en-US');
const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const byDesc = (key) => (a, b) => (b[key] ?? -1) - (a[key] ?? -1) || a.name.localeCompare(b.name);
const list = (words) => `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;

const FIELD_LABEL = Object.fromEntries(BOARD_FIELDS.map((f) => [f.id, f.label]));
const STATE = {
  ranked: 'Ranked',
  low: 'Low confidence',
  gen: 'Generated data',
  size: 'Size not checked',
  copy: 'Copy differs',
  held: 'Held back',
  insufficient: 'Insufficient rows',
};

const BAND_SPANS = BANDS.map((b, i) => ({ ...b, max: i === 0 ? 100 : BANDS[i - 1].min }));
const bandRange = (b) => (b.max === 100 ? `${b.min} and up` : b.min === 0 ? `under ${b.max}` : `${b.min} to ${b.max - 1}`);
const bandCount = (b) => `${b.n} ${b.label.toLowerCase()}`;
const bandsOf = (rows) => BANDS.map((b) => ({ ...b, n: rows.filter((r) => bandOf(r.score).id === b.id).length }));

// Every dataset the board shows a score for, with its score in each version, and those labelled before scoring
const SCORED = BOARD_ROWS.filter((r) => r.score != null).map((r) => ({ ...r, history: BOARD_HISTORY[r.key] }));
const LABELLED = SCORED.filter((r) => r.group);
const GOOD = LABELLED.filter((r) => r.group === 'good');
const DIRTY = LABELLED.filter((r) => r.group === 'dirty');
// Every known-dirty dataset on the board, with or without a score; with each research pair's copy with errors, the corpus's known-dirty files
const DIRTY_ALL = BOARD_ROWS.filter((r) => r.group === 'dirty');
const GOOD_AT_90 = GOOD.filter((r) => r.score >= 90).length;
const DIRTY_UNDER_70 = DIRTY.filter((r) => r.score < 70).length;
// Misses: a known-good dataset under 90 or a known-dirty one at 70 or more, worst first
const MISSES = [
  ...GOOD.filter((r) => r.score < 90).sort((a, b) => a.score - b.score),
  ...DIRTY.filter((r) => r.score >= 70).sort((a, b) => b.score - a.score),
];

// Research pairs: the ones whose errors the benchmark labelled, biggest gap first
const ERRORS = { mv: 'missing values', outlier: 'outliers', mislabel: 'wrong labels', inconsistency: 'inconsistent values' };
const pairLabel = (p) => {
  const [type, ...rest] = p.name.split('_');
  if (ERRORS[type]) return { name: rest.join(' ').replace(/ major$/, ''), errors: ERRORS[type] };
  return { name: capital(p.name.replace('_', ' ')), errors: 'mixed errors' };
};
const PAIRS = BOARD_PAIRS.filter((p) => p.counted)
  .map((p) => ({ ...p, ...pairLabel(p), gap: p.clean - p.dirty }))
  .sort((a, b) => b.gap - a.gap || b.clean - a.clean);
const PAIRS_HIGHER = PAIRS.filter((p) => p.gap > 0).length;
const PAIRS_LEVEL = PAIRS.filter((p) => p.gap === 0);
const PAIRS_LOWER = PAIRS.filter((p) => p.gap < 0).length;

const FIRST_V = BOARD_VERSIONS[0].version;
const LAST_V = BOARD_VERSIONS[BOARD_VERSIONS.length - 1].version;
// The versions the held-out sets, the attack cases and the sample tests below were run on; the newest version has scored no held-out set yet
const HELD_VERSIONS = BOARD_VERSIONS.slice(0, -1);
const HELD_V = HELD_VERSIONS[HELD_VERSIONS.length - 1].version;
// The versions held-out sets 8 and 9, the attack cases and the sample tests were run on together
const TESTED_VERSIONS = BOARD_VERSIONS.slice(0, 6);
const LAST_TESTED = TESTED_VERSIONS[TESTED_VERSIONS.length - 1].version;
const pct = (n) => `${n.toFixed(1).replace(/\.0$/, '')}%`;
const span = (values) => `${pct(Math.min(...values))} to ${pct(Math.max(...values))}`;

// Board rows with a recorded download source
const SOURCED = BOARD_ROWS.filter((r) => r.source).length;

const RUN = [
  { label: 'Live now', text: `Appraisal ${BOARD.version}, since ${BOARD.frozen}` },
  {
    label: 'Board',
    text: `${BOARD_ROWS.length} public tables in ${BOARD_FIELDS.length} industries; ${SOURCED} from OpenML and Hugging Face, ${BOARD_ROWS.length - SOURCED} with no recorded download source`,
  },
  { label: 'Unseen data', text: `No held-out set has scored ${LAST_V} yet; sets 7 to 15 tested earlier versions` },
  {
    label: 'Archived',
    text: (
      <>
        {RELEASES.map((r) => (
          <span key={r.id} className="block">
            Research release {r.id}:{' '}
            <a className="underline underline-offset-2 hover:text-ink-secondary" href={`https://doi.org/${r.doi}`} {...NEW_TAB}>
              {r.doi}
            </a>
          </span>
        ))}
      </>
    ),
  },
];

/** Values lead, names follow; absolutely placed by its chart. */
const Tip = ({ value, name, detail, style }) => (
  <span
    className="pointer-events-none absolute z-10 w-max max-w-[15rem] rounded-lg border border-border bg-card px-3 py-2 shadow-lift"
    style={style}
  >
    <span className="block text-body font-semibold tabular-nums text-ink">{value}</span>
    <span className="block text-body-sm text-ink-secondary">{name}</span>
    {detail && <span className="block text-body-sm text-ink-muted">{detail}</span>}
  </span>
);

/**
 * Places a tip over a point in viewBox units. It flips inward near the sides
 * and below the point near the top, since the chart's scroll box clips it.
 */
const tipAt = (x, y, W, H) => {
  const left = (x / W) * 100;
  const top = (y / H) * 100;
  const tx = left > 75 ? '-100%' : left < 25 ? '0%' : '-50%';
  const ty = top < 35 ? '14px' : 'calc(-100% - 14px)';
  return { left: `${left}%`, top: `${top}%`, transform: `translate(${tx}, ${ty})` };
};

const Key = ({ swatch, children }) => (
  <li className="flex items-center gap-2">
    {swatch}
    {children}
  </li>
);

const BAND_LEGEND = BAND_SPANS.map((b) => (
  <Key key={b.id} swatch={<span className={`h-2.5 w-4 rounded-sm ${BAND_COLOR[b.id].bg}`} />}>
    {b.label}, {bandRange(b)}
  </Key>
));

/** A native disclosure for the detail under a figure: closed by default, it works without JavaScript and from the keyboard. */
const More = ({ label = 'Details', className = 'mt-5 border-t border-border pt-4', children }) => (
  <details className={`group ${className} [&_summary::-webkit-details-marker]:hidden`}>
    <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 rounded text-body-sm font-medium text-ink">
      <ChevronDown className="h-4 w-4 shrink-0 text-ink-secondary transition-transform duration-150 group-open:rotate-180" aria-hidden="true" />
      {label}
    </summary>
    <div className="mt-3 animate-fade-in text-body-sm text-ink-secondary">{children}</div>
  </details>
);

const ChartCard = ({ id, title, note, shown, legend, footer, children }) => (
  <Card as="figure" aria-labelledby={id} className="p-5 md:p-6">
    <figcaption className="flex flex-wrap items-start justify-between gap-x-8 gap-y-2">
      <span className="block max-w-2xl">
        <h3 id={id} className="text-heading-lg text-ink">
          {title}
        </h3>
        <span className="mt-1 block text-body-sm text-ink-muted">{note}</span>
      </span>
      {shown && <span className="text-body-sm tabular-nums text-ink-muted">{shown}</span>}
    </figcaption>
    {legend && <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-body-sm text-ink-secondary">{legend}</ul>}
    <div className="mt-5">{children}</div>
    {footer && <More>{typeof footer === 'string' ? <p>{footer}</p> : footer}</More>}
  </Card>
);

const WRONG_30 = TRAINING_SETS[0].sets.find((t) => t.damage === 'wrong' && t.rate === 30);
const CLEAN_17 = TRAINING_SETS[0].sets.find((t) => t.damage === 'clean');
const RANK_9B = RANK_AGREEMENT.find((r) => r.model === '9B');
const RANK_17B = RANK_AGREEMENT.find((r) => r.model === '1.7B');

const pts = (v) => `${v < 0 ? '-' : '+'}${Math.abs(v).toFixed(1)}`;
const GAIN1 = (v) => `${v < 0 ? '-' : '+'}${Math.abs(v).toFixed(1)}`;
const GAIN = (v) => `${v < 0 ? '-' : '+'}${Math.abs(v).toFixed(3)}`;
const GAIN_ROWS = SELECTION.fb.groups.map((g) => ({
  label: g.label,
  rows: [
    { name: 'Predictive signal', value: g.signal, tone: 'signal' },
    { name: 'Readiness', value: g.readiness, tone: 'readiness' },
  ],
}));
const VS_ALL_ROWS = [
  { label: 'Predictive signal’s five blocks against all ten, 30% of labels wrong', rows: SELECTION.fb.vsAll.map((v) => ({ name: v.label.endsWith('tree model') ? 'Tree model' : 'Linear model', value: v.signal, tone: 'signal' })) },
];
const LLM_ROWS = [
  {
    label: 'Predictive signal’s pick against a random pick',
    rows: [
      { name: 'Both tables', value: SELECTION.llm2.gap, tone: 'signal' },
      ...SELECTION.llm2.tables.map((t) => ({ name: t.name, value: [t.gap], tone: 'signal' })),
    ],
  },
  {
    label: 'Predictive signal’s pick against all ten blocks',
    rows: [
      { name: 'Both tables', value: SELECTION.llm2.vsAll, tone: 'signal' },
      ...SELECTION.llm2.tables.map((t) => ({ name: t.name, value: [t.vsAll], tone: 'signal' })),
    ],
  },
];
const PHASE_F_TOP = [...SELECTION.phaseF.tasks]
  .flatMap((t) => [
    { task: t.task, model: 'tree', value: t.tree[0], seeds: t.tree[1] },
    { task: t.task, model: 'linear', value: t.linear[0], seeds: t.linear[1] },
  ])
  .sort((a, b) => b.value - a.value);

/** Each layer's job and its headline figures, every one from layerTests.js, readinessBoard.js or benchmarks.js. */
const LAYERS = [
  {
    id: 'readiness',
    eyebrow: 'Layer 1',
    title: 'Readiness',
    summaryTitle: 'Readiness',
    jump: 'Jump to readiness tests',
    lede: `Is the table clean and well-formed? ${LAST_V} on every test group: the board, the attack cases, the cleaning pairs and the held-out sets.`,
    rows: [
      ['Gives', 'A score from 0 to 100 and its band'],
      ['Checks', capital(list(CHECKS.map((c) => c.name.toLowerCase())))],
      ['Trust', 'Proven for every appraisal; anyone can check the proof'],
    ],
    figures: [
      { value: `${METHOD.marks.good90} of ${METHOD.marks.good}`, note: 'known-good files at 90 or more' },
      { value: pct(METHOD.marks.goodAboveDirtyPct), note: 'good above dirty, every pair' },
      { value: `${LAYER1.attacks.property} of ${LAYER1.attacks.propertyOf}`, note: 'property attack cases held' },
      { value: `${LAYER1.heldout.stabilityHeld} of ${LAYER1.heldout.stabilityDraws}`, note: "row samples keep their full file's band and score" },
    ],
  },
  {
    id: 'signal',
    eyebrow: 'Layer 2',
    title: 'Signal',
    summaryTitle: 'Predictive signal',
    jump: 'Jump to the predictive signal tests',
    lede: 'What can a model learn from the table? Tested against models trained on clean and damaged copies of real tables.',
    rows: [
      ['Gives', 'Predictive signal (strong, moderate or weak), and whether one column predicts the label'],
      ['Reads', 'The label column you name, or the one detected'],
      ['Trust', 'Measured inside an attested enclave; it never changes the score'],
    ],
    figures: [
      {
        value: `+${SELECTION.llm2.gap[0].toFixed(1)}`,
        note: `points of accuracy on Qwen3.5-2B for the half of a training set predictive signal picks over a random half; level with all ten blocks on half the data`,
      },
      { value: String(RANK_9B.signal), note: 'how closely predictive signal ranks the 9B model\'s training sets as the model does (1 is the same order), over five training sets per model' },
      { value: (CLEAN_17.accuracy - WRONG_30.accuracy).toFixed(2), note: 'points of accuracy the 1.7B model lost at 30% wrong labels' },
      { value: `${SEPARATION.planted.flagged} of ${SEPARATION.planted.of}`, note: 'planted copies of the label caught' },
    ],
  },
];

/** How predictive signal is read, for "How the score works". */
const LABEL_SIGNAL_RULES = [
  ['Measures', 'How well the other columns predict the label, as a five-fold cross-validated AUC over a sample of the rows.'],
  ['Bands', `Strong at ${(SIGNAL_BANDS.strong / 1e6).toFixed(3)} or more, moderate at ${(SIGNAL_BANDS.moderate / 1e6).toFixed(3)} or more, weak below.`],
  ['Not measured', 'When no label is named or detected, the label has one value, or fewer than 20 rows are sampled.'],
  ['Separation flag', 'One column alone separates the labels almost perfectly. A copy of the label shows up this way, but so can a key.'],
  ['Spelling', `A label written 3 or 3.0 trains a model the same: ${SELECTION.labelSpelling.canonical.toFixed(1)}% against ${SELECTION.labelSpelling.mixed.toFixed(1)}% on one table, a gap of ${pts(SELECTION.labelSpelling.gap[0])} points [${pts(SELECTION.labelSpelling.gap[1])}, ${pts(SELECTION.labelSpelling.gap[2])}] that the test cannot tell from none.`],
  ['Trust', 'Measured inside a secure enclave and attested. The proof covers readiness, not predictive signal.'],
];

/** A layer's heading band: what the layer does, beside its headline figures. */
const LayerBand = ({ layer }) => (
  <Section tone="secondary" spacing="compact" aria-labelledby={layer.id}>
    <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-end">
      <div>
        <p className="text-body font-semibold tabular-nums text-ink-secondary">{layer.eyebrow}</p>
        <h2 id={layer.id} className="mt-1 text-display-lg text-ink">
          {layer.title}
        </h2>
        <p className="mt-4 max-w-xl text-lede text-ink-secondary">{layer.lede}</p>
        <dl className="mt-5 divide-y divide-border-light border-t border-border-light">
          {layer.rows.map(([term, text]) => (
            <div key={term} className="grid grid-cols-[4.5rem_1fr] gap-4 py-2.5">
              <dt className="text-body-sm text-ink-muted">{term}</dt>
              <dd className="text-body-sm text-ink">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
      <dl className={`grid grid-cols-2 gap-x-6 gap-y-6 ${layer.figures.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-4 lg:grid-cols-2'}`}>
        {layer.figures.map((f) => (
          <div key={f.note} className="border-t-2 border-border pt-2">
            <dt className="sr-only">{f.note}</dt>
            <dd className="text-[2rem] font-semibold leading-none tabular-nums text-ink">{f.value}</dd>
            <dd className="mt-2 text-body-sm text-ink-secondary">{f.note}</dd>
          </div>
        ))}
      </dl>
    </div>
  </Section>
);


/** A group's datasets by band, best first, with a 2px gap between bands; the counts are spelled out below it. */
const BandBar = ({ bands }) => {
  const present = bands.filter((b) => b.n > 0);
  return (
    <span className="block min-w-[14rem]">
      <span className="flex h-3 gap-0.5">
        {present.map((b) => (
          <span
            key={b.id}
            title={`${b.label}: ${b.n}`}
            className={`basis-0 rounded-sm ${BAND_COLOR[b.id].bg}`}
            style={{ flexGrow: b.n }}
          />
        ))}
      </span>
      <span className="mt-2 block text-body-sm text-ink-secondary">{present.map(bandCount).join(', ')}</span>
    </span>
  );
};

const Head = ({ children }) => (
  <th scope="col" className="pb-3 pr-4 text-table-head font-normal uppercase text-ink-muted">
    {children}
  </th>
);

const TextButton = ({ onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className="rounded text-body-sm font-medium text-ink underline decoration-border underline-offset-4 hover:decoration-ink"
  >
    {children}
  </button>
);

const ScoreCell = ({ score }) => {
  // Under 100 rows the app shows "Insufficient rows" in place of a score.
  if (score == null) return <span className="text-ink-muted">Insufficient rows</span>;
  const band = bandOf(score);
  return (
    <span className="flex items-center gap-3 whitespace-nowrap">
      <span className="w-8 font-medium tabular-nums text-ink">{score}</span>
      <span className="flex items-center gap-1.5 text-ink-secondary">
        <span className={`h-2 w-2 rounded-full ${BAND_COLOR[band.id].bg}`} aria-hidden="true" />
        {band.label}
      </span>
    </span>
  );
};

/** A dataset's name, linked to its page on its source where the board has one. */
const DatasetName = ({ row }) =>
  row.url ? (
    <a
      href={row.url}
      {...NEW_TAB}
      className="inline-flex items-center gap-1 rounded font-medium text-ink underline decoration-border underline-offset-4 hover:decoration-ink"
    >
      {row.name}
      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="sr-only"> (opens in new tab)</span>
    </a>
  ) : (
    <span className="font-medium text-ink">{row.name}</span>
  );

/** Known good and known dirty datasets, each split by band. */
const AgreementBars = () => (
  <dl className="space-y-5">
    {[
      ['Known good', GOOD],
      ['Known dirty', DIRTY],
    ].map(([label, lane]) => (
      <div key={label} className="grid gap-2 sm:grid-cols-[9rem_1fr] sm:gap-6">
        <dt className="text-body-sm font-medium text-ink">
          {label}
          <span className="block font-normal text-ink-muted">{lane.length} datasets</span>
        </dt>
        <dd>
          <BandBar bands={bandsOf(lane)} />
        </dd>
      </div>
    ))}
  </dl>
);

// Score against size: rows on a log scale, from 100 to past the biggest dataset
const SIZED = LABELLED.filter((r) => r.rows);
const LOG = [2, Math.log10(Math.max(...SIZED.map((r) => r.rows)) * 1.5)];
const SC = { W: 800, H: 360, l: 40, r: 16, t: 16, b: 40 };
const sx = (rows) => SC.l + ((Math.log10(rows) - LOG[0]) / (LOG[1] - LOG[0])) * (SC.W - SC.l - SC.r);
const sy = (score) => SC.t + (1 - score / 100) * (SC.H - SC.t - SC.b);
const ROW_TICKS = [
  [100, '100'],
  [1000, '1k'],
  [10000, '10k'],
  [100000, '100k'],
  [1000000, '1M'],
].filter(([v]) => Math.log10(v) <= LOG[1]);

/** Colour is the band; shape is the label written down before scoring (filled good, ring dirty). */
const SizeScatter = () => {
  const [tip, setTip] = useState(null);
  return (
    <ScrollX>
      <div className="relative min-w-[36rem]">
        <svg viewBox={`0 0 ${SC.W} ${SC.H}`} className="block w-full" role="img" aria-label={`Readiness against rows for ${SIZED.length} labelled datasets`}>
          {[0, 50, 70, 90, 100].map((s) => (
            <g key={s}>
              <line x1={SC.l} x2={SC.W - SC.r} y1={sy(s)} y2={sy(s)} className={s === 0 ? 'stroke-ink-muted' : 'stroke-border'} />
              <text x={SC.l - 8} y={sy(s) + 4} textAnchor="end" fontSize="11" className="fill-ink-muted">
                {s}
              </text>
            </g>
          ))}
          {ROW_TICKS.map(([v, label]) => (
            <text key={v} x={sx(v)} y={sy(0) + 18} textAnchor="middle" fontSize="11" className="fill-ink-muted">
              {label}
            </text>
          ))}
          <text x={SC.W - SC.r} y={SC.H - 4} textAnchor="end" fontSize="11" className="fill-ink-muted">
            Rows, log scale
          </text>
          {SIZED.map((r) => {
            const cx = sx(r.rows);
            const cy = sy(r.score);
            const on = tip?.id === r.key;
            const color = tone(r.score);
            return (
              <g
                key={r.key}
                onPointerEnter={() =>
                  setTip({
                    id: r.key,
                    value: r.score,
                    name: r.name,
                    detail: `${fmt(r.rows)} rows, known ${r.group} before scoring`,
                    style: tipAt(cx, cy, SC.W, SC.H),
                  })
                }
                onPointerLeave={() => setTip(null)}
              >
                <circle cx={cx} cy={cy} r="12" fill="transparent" />
                <circle cx={cx} cy={cy} r={on ? 8.5 : 7} className="fill-card" />
                {r.group === 'dirty' ? (
                  <circle cx={cx} cy={cy} r={on ? 5.5 : 4.25} strokeWidth="1.75" className={`fill-card ${color.stroke}`} />
                ) : (
                  <circle cx={cx} cy={cy} r={on ? 6.5 : 5} className={color.fill} />
                )}
              </g>
            );
          })}
        </svg>
        {tip && <Tip {...tip} />}
      </div>
    </ScrollX>
  );
};

/** Every miss, named, with the check that cost it most where the board notes one. */
const MissTable = () => (
  <ScrollX>
    <table className={`w-full min-w-[44rem] text-left text-body-sm ${STICKY_FIRST}`}>
      <caption className="sr-only">Datasets where the score disagreed with the label written down before scoring</caption>
      <thead>
        <tr className="border-b border-ink">
          <Head>Dataset</Head>
          <Head>Picked as</Head>
          <Head>Readiness</Head>
          <Head>Weakest check</Head>
          <Head>Industry</Head>
        </tr>
      </thead>
      <tbody>
        {MISSES.map((r) => (
          <tr key={r.key} className="border-b border-border align-top">
            <th scope="row" className="py-3 pr-4 font-normal">
              <DatasetName row={r} />
            </th>
            <td className="py-3 pr-4 text-ink-secondary">Known {r.group}</td>
            <td className="py-3 pr-4">
              <ScoreCell score={r.score} />
            </td>
            <td className="py-3 pr-4 text-ink-secondary">{r.lowest ? capital(r.lowest) : 'Not noted'}</td>
            <td className="py-3 text-ink-secondary">{FIELD_LABEL[r.field]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </ScrollX>
);

/** Each pair on one line: the copy with errors a ring, the cleaned copy filled in its band's colour. */
const PairsChart = () => (
  <ol>
    {PAIRS.map((p) => (
      <li
        key={p.name}
        className="grid grid-cols-[1fr_4.5rem] items-center gap-x-3 gap-y-1 py-1.5 sm:grid-cols-[minmax(0,16rem)_1fr_5rem]"
      >
        {/* On narrow screens the name takes its own line above the pair, in full. */}
        <span className="col-span-2 text-body-sm text-ink-secondary sm:col-span-1 sm:truncate" title={`${p.name}, ${p.errors}`}>
          <span className="text-ink">{p.name}</span>, {p.errors}
        </span>
        <span className="relative h-5" aria-hidden="true">
          <span className="absolute inset-x-0 top-1/2 h-px bg-border" />
          {[50, 70, 90].map((s) => (
            <span key={s} className="absolute inset-y-0 w-px bg-border" style={{ left: `${s}%` }} />
          ))}
          {p.gap > 0 && (
            <span className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-ink-muted" style={{ left: `${p.dirty}%`, width: `${p.gap}%` }} />
          )}
          <span
            className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.75px] border-ink-secondary bg-card"
            style={{ left: `${p.dirty}%` }}
          />
          <span
            className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card ${tone(p.clean).bg}`}
            style={{ left: `${p.clean}%` }}
          />
        </span>
        <span className="text-right text-body-sm tabular-nums text-ink-secondary">
          {p.gap > 0 ? (
            <>
              {p.dirty} to <span className="text-ink">{p.clean}</span>
            </>
          ) : (
            <>
              <span className="text-ink">{p.clean}</span>, level
            </>
          )}
        </span>
      </li>
    ))}
  </ol>
);

// How each version ranked the same datasets, after Artificial Analysis's capability comparison:
// the eight known-good and eight known-dirty datasets whose rank moved most from the first
// version to the last, ranked among themselves in every version
const rankIn = (rows, v) => new Map(rows.map((r) => [r.key, 1 + rows.filter((o) => o.history[v] > r.history[v]).length]));
const MOVERS = (() => {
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
const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

// A sideways-scrolling box with a hint while its content is wider than the screen. `end` starts it at the right edge,
// so the newest versions are in view first; the first column of a table inside stays pinned.
const STICKY_FIRST = '[&_tr>*:first-child]:sticky [&_tr>*:first-child]:left-0 [&_tr>*:first-child]:z-10 [&_tr>*:first-child]:bg-card';
const ScrollX = ({ end = false, children }) => {
  const box = useRef(null);
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const measure = () => setWide(el.scrollWidth > el.clientWidth + 1);
    measure();
    if (end) el.scrollLeft = el.scrollWidth;
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [end]);
  return (
    <>
      {wide && <p className="mb-2 text-body-sm text-ink-muted">Scroll sideways for every column.</p>}
      <div ref={box} className="overflow-x-auto">
        {children}
      </div>
    </>
  );
};

const VersionRanks = () => {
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
const VersionTable = ({ caption, rows, versions = BOARD_VERSIONS }) => (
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

const of = (counts, totals) => counts.map((n, i) => `${n} of ${Array.isArray(totals) ? totals[i] : totals}`);

const EVERY_TEST = [
  {
    label: 'Good and dirty pairs in order, on the files the rules were tuned on',
    detail: `${BOARD_VERSIONS[0].good} known-good and ${BOARD_VERSIONS[0].dirty} known-dirty files, counting each research pair's copy with errors; shows fit`,
    cells: HELD_VERSIONS.map((v) => pct(v.goodAboveDirtyPct)),
  },
  {
    label: 'Good and dirty pairs in order, on held-out set 9',
    detail: `${HELDOUT9.good} known-good and ${HELDOUT9.dirty} known-dirty files, unseen by ${FIRST_V} to ${LAST_TESTED}; 0.12 and ${HELD_V} were built after it was seen`,
    cells: HELDOUT9.marks[2].values,
  },
  {
    label: 'Good and dirty pairs in order, on held-out set 8',
    detail: 'The 66 real exports that could be rebuilt unchanged, in CSV, TSV, JSON and JSONL',
    cells: HELDOUT8_PAIRS,
  },
  {
    label: 'Good and dirty pairs in order, on held-out set 7',
    detail: '10 known-good and 9 known-dirty files, with robustness files',
    cells: HELDOUT7_PAIRS,
  },
  {
    label: 'Attack cases passed',
    detail: 'Files built to break the score; counted where a version reports what the case checks',
    cells: of(ATTACK_CASES.passed, ATTACK_CASES.judged),
  },
  {
    label: "Samples that keep their full file's score",
    detail: `${STABILITY.draws} samples of 100 to 10,000 rows, in the same band and within 5 points`,
    cells: of(STABILITY.held, STABILITY.draws),
  },
  {
    label: "Samples of 1,000 rows that keep their full file's score",
    detail: `The ${STABILITY.at1000.draws} of those samples drawn at 1,000 rows`,
    cells: of(STABILITY.at1000.held, STABILITY.at1000.draws),
  },
];

const HELDOUT9_ROWS = HELDOUT9.marks.map((m) => ({ label: m.mark, detail: `${m.needed} needed`, cells: m.values, met: m.met }));
// Each mark as a share, with the range its 95% interval covers on the line below
const HELDOUT9_INTERVAL_ROWS = HELDOUT9.intervals.map((m) => ({
  label: m.mark,
  cells: m.values.map(([share, low, high]) => (
    <>
      <span className="block">{pct(share)}</span>
      <span className="block text-ink-muted">
        {low} to {high}
      </span>
    </>
  )),
}));

/** Set 9's four marks as shares with intervals, 0.14 joining the pairs mark as a development reading without an interval. */
const share = (needed) => (needed.endsWith('%') ? parseFloat(needed) : (100 * Number(needed.split(' of ')[0])) / Number(needed.split(' of ')[1]));
// 0.14 read set 9 in development, after the set was seen, and is level with 0.13 on every mark
// (aseryx_benchmarks benchmarks/reports/runs/2026-12-10-0.14-release-compare.md); it has a share and no interval.
const SET9_MARKS = HELDOUT9.intervals.map((m, i) => ({
  mark: m.mark,
  need: share(HELDOUT9.marks[i].needed),
  values: [...m.values, [m.values[m.values.length - 1][0]]],
}));
const SET9_SEEN = ['0.12', '0.13', LAST_V];

const SET9_FILES = HELDOUT9.good + HELDOUT9.dirty + HELDOUT9.usable + HELDOUT9.twins + HELDOUT9.checks;

const RESEARCH = 'https://github.com/Aseryx/aseryx_research';

// How each test is run; the ids are linked from outside the page
const HOW_WE_TEST = [
  {
    title: 'Labels come before scores',
    text: "In a held-out set each file is labelled good or dirty from what its publisher documents: checks and validation for good, a stated defect for dirty. No label comes from looking at the data. On the board, each dataset's label comes from its reputation and was written down before scoring.",
  },
  {
    id: 'registration',
    title: 'Registered before download',
    text: `A held-out set is written down before any file is downloaded: the files, their labels, the pass marks, the rules for leaving a file out and how versions will be compared. Set 9 was registered on Nov 9, 2026 with ${HELDOUT9.registered} files and no prediction for any version. ${SET9_FILES} were kept; the other ${
      HELDOUT9.registered - SET9_FILES
    } were left out: ${HELDOUT9.excludedByRule} under the registered rules (a download that failed or broke a safety check, or a count that differed from the publisher's), ${
      HELDOUT9.twinsWithoutOriginal
    } copies whose originals were left out, and 1 copy our tool could not build.`,
  },
  {
    title: 'Scored once, on a frozen score',
    text: 'The score is frozen first. Every downloaded file is kept unchanged with its SHA-256, and each version scores those copies once. After that the set counts as files the score has seen, and the next test needs a new set.',
  },
  {
    id: 'gate',
    title: 'A gate on every change',
    text: "No change to the score ships until it has run the same gate: its marks on the 439-file corpus beside the live version's, every file whose score moved, the attack cases, which must pass, and a set of small files whose results must stay the same.",
  },
  {
    id: 'proofs',
    title: 'A proof for every score',
    text: `For ${LAST_V}, every score comes with a proof that it was worked out by the same fixed method. We made and checked one for all ${PROOFS.files} files we tune on, and each matched the score. Making a proof took a median of ${PROOFS.proveMsMedian} ms and at most ${PROOFS.proveMsMax} ms; checking one took about ${PROOFS.verifyMsMedian} ms, on one machine. The ${LAST_TESTED} proofs for every file of held-out set 9 are published, so anyone can check them without seeing how the score is worked out. A proof shows the score follows from what was counted in the file, under a method fixed beforehand. It does not show the counting itself was right.`,
    links: [{ href: `${RESEARCH}/tree/main/heldout9#proofs-for-v11`, label: 'Check the proofs' }],
  },
  {
    id: 'replication',
    title: 'Every version can be run again',
    text: `We keep what it takes to run every version from ${FIRST_V} to ${LAST_V} as it was when frozen. Running one again gives the scores recorded for it, which is how ${FIRST_V} to 0.9 could be scored on sets 8 and 9 after the fact.`,
  },
  {
    id: 'record',
    title: 'The full record is public',
    text: 'Every held-out set we publish comes with its registration, every file with its source, licence and SHA-256, each version\'s score per file, the intervals and every exclusion. Each release is archived on Zenodo with a DOI, so it can be cited and stays as published. From set 10 on, each registration is published and timestamped before any file is downloaded.',
    links: [
      { href: RESEARCH, label: 'Aseryx research on GitHub' },
      { href: 'https://doi.org/10.5281/zenodo.24117307', label: 'DOI 10.5281/zenodo.24117307' },
    ],
  },
  {
    id: 'limits',
    title: "What this doesn't show yet",
    text: `On files they had not seen, ${FIRST_V} to ${LAST_TESTED} ranked good above dirty no better than ${FIRST_V}, and the lead of ${HELD_V} over 0.12 on sets 11 and 12 is within the margin. ${LAST_V} has scored no held-out set yet. A held-out set has about a hundred labelled files, so only large differences are clear. The attack cases grew with the versions. Which wrong cells each version catches and misses is not measured yet. The engines aren't public, so others can't yet run the score themselves.`,
  },
];

// Dated results, newest first
const RESULTS_LOG = [
  {
    date: 'Dec 15, 2026',
    text: `Two research releases archived on Zenodo. Release A (DOI ${RELEASES[0].doi}) holds the held-out set records and the 0.13.1, 0.13.2 and 0.14 version records. Release B (DOI ${RELEASES[1].doi}) holds the training-value tests: models fine-tuned on clean and damaged copies of real tables, whether predictive signal and readiness pick better training data, and where nothing could be gained. On Qwen3.5-2B, the half of a training set predictive signal picks scored ${SELECTION.llm2.gap[0].toFixed(1)} points above a random half and level with all ten blocks.`,
    links: [
      { href: `https://doi.org/${RELEASES[0].doi}`, label: `Release A, ${RELEASES[0].doi}` },
      { href: `https://doi.org/${RELEASES[1].doi}`, label: `Release B, ${RELEASES[1].doi}` },
      { href: `${RESEARCH}/tree/main/training-value`, label: 'The training-value record on GitHub' },
    ],
  },
  {
    date: 'Dec 10, 2026',
    text: `${LAST_V} live in the product. No held-out set has scored ${LAST_V} yet. On the tests used while it was developed, which carry no claim about unseen data: 225 of 240 row samples keep their full file's band and score; 70 of 70 property attack cases hold; on set 9, already seen, it is level with ${HELD_V} on every mark.`,
    links: [{ href: `${RESEARCH}/tree/main/0-14`, label: 'The release on GitHub' }],
  },
  {
    date: 'Dec 4, 2026',
    text: `${HELD_V} updated in the product. Blank answers to questions a row was never asked are excused. Rare values in small tables are allowed for. Copies with one edited column count as duplicates. Labels such as <=50K and >50K stay apart. Held-out sets 13 to 15 are published; none had enough files to decide. ${LAST_TESTED}, 0.12 and ${HELD_V} were scored with the same inputs on sets 7 and 8 and on the attack cases.`,
    links: [{ href: `${RESEARCH}/tree/main/heldout15`, label: 'Held-out set 15 on GitHub' }, { href: `${RESEARCH}/tree/main/v13-2`, label: 'The release on GitHub' }],
  },
  {
    date: 'Dec 3, 2026',
    text: `Held-out set 12 registered and timestamped before download, then scored once by ${HELD_V} and 0.12, with every result published beside it.`,
    links: [{ href: `${RESEARCH}/tree/main/heldout12`, label: 'Held-out set 12 on GitHub' }],
  },
  {
    date: 'Dec 1, 2026',
    text: `${HELD_V} live in the product: blanks cost their share of the cells, and a second layer, measured in a secure enclave, describes what a table can teach a model about its label. Held-out set 11 scored once by ${HELD_V} and 0.12.`,
    links: [{ href: `${RESEARCH}/tree/main/heldout11`, label: 'Held-out set 11 on GitHub' }],
  },
  {
    date: 'Nov 24, 2026',
    text: `0.12 live in the product, scored from the data alone. Held-out set 10 scored once by 0.12 and ${LAST_TESTED}: level.`,
    links: [{ href: `${RESEARCH}/tree/main/heldout10`, label: 'Held-out set 10 on GitHub' }],
  },
  {
    date: 'Nov 10, 2026',
    text: `Held-out set 9 published in full, with a proof of every ${LAST_TESTED} score that anyone can check.`,
    links: [{ href: `${RESEARCH}/tree/main/heldout9`, label: 'Held-out set 9 on GitHub' }],
  },
  {
    date: 'Nov 9, 2026',
    text: `Held-out set 9 registered, then scored once by every version from ${FIRST_V} to ${LAST_TESTED}. ${FIRST_V} to 0.9 scored on the set 8 files that could be rebuilt. Attack cases and sample tests run on every version, and 95% intervals added to every comparison.`,
  },
  { date: 'Oct 30, 2026', text: `${LAST_TESTED} frozen and live in the product. Held-out set 8 scored once on 0.10 and ${LAST_TESTED}; neither met all its marks.` },
  { date: 'Oct 23, 2026', text: `0.10 replaced ${FIRST_V} in the product.` },
];

/**
 * The industry filter for the lookup: a button that opens every industry in
 * two columns with its count. Escape or a click outside closes it, and focus
 * goes back to the button.
 */
const IndustryMenu = ({ value, options, onChange }) => {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const trigger = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => {
      if (!box.current?.contains(e.target)) setOpen(false);
    };
    const escape = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', escape);
    box.current?.querySelector('[aria-pressed="true"]')?.focus();
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);
  const current = options.find((o) => o.id === value) ?? options[0];
  return (
    <div ref={box} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls="industry-menu"
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-body-sm text-ink transition-colors duration-150 hover:border-border-hover"
      >
        <span className="text-ink-muted">Industry</span>
        <span className="font-medium">{current.label}</span>
        <ChevronDown className={`h-4 w-4 text-ink-muted transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div
          id="industry-menu"
          className="absolute left-0 top-full z-40 mt-2 w-[min(42rem,calc(100vw-3rem))] rounded-xl border border-border bg-card p-2 shadow-lift"
        >
          <ul className="grid gap-0.5 sm:grid-cols-2">
            {options.map((o) => {
              const on = o.id === value;
              return (
                <li key={o.id || 'all'}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      onChange(o.id);
                      setOpen(false);
                      trigger.current?.focus();
                    }}
                    className={`flex w-full items-center justify-between gap-4 rounded-lg px-3 py-2 text-left text-body-sm ${
                      on ? 'bg-secondary font-medium text-ink' : 'text-ink-secondary hover:bg-secondary hover:text-ink'
                    }`}
                  >
                    <span>{o.label}</span>
                    <span className="tabular-nums text-ink-muted">{o.n}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};

const INDUSTRY_OPTIONS = [
  { id: '', label: 'All industries', n: BOARD_ROWS.length },
  ...BOARD_FIELDS.map((f) => ({ id: f.id, label: f.label, n: BOARD_ROWS.filter((r) => r.field === f.id).length })),
];
const FIRST = 10;

const SIGNAL_BAND_CROSSERS = BOARD_ROWS.filter((r) => (BOARD_PREDICTIVE_SIGNAL[r.key]?.[2] ?? 1) > 1).map((r) => r.name);
const SIGNAL_MEASURED = BOARD_ROWS.filter((r) => BOARD_PREDICTIVE_SIGNAL[r.key]).length;
const joinNames = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

/** A dataset's predictive signal at the registered sample key; a dataset with no declared label has none to show. */
const LabelSignalCell = ({ rowKey }) => {
  const signal = signalReading(rowKey);
  if (!signal) return <span className="text-ink-muted">Not measured: no label declared</span>;
  return (
    <span className="block whitespace-nowrap">
      <span className="font-medium text-ink">{signal.words}</span>
      <span className="ml-2 tabular-nums text-ink-secondary">{signal.auc}</span>
      {signal.bands > 1 && <span className="block whitespace-normal text-ink-muted">Band changes with the sample key</span>}
    </span>
  );
};

/** Every dataset on the board, searchable by name or source and filtered by industry. */
const Lookup = () => {
  const [query, setQuery] = useState('');
  const [field, setField] = useState('');
  const [all, setAll] = useState(false);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BOARD_ROWS.filter(
      (r) => (!field || r.field === field) && (!q || `${r.name} ${r.ref ?? ''} ${r.source ?? ''}`.toLowerCase().includes(q))
    ).sort(byDesc('score'));
  }, [query, field]);
  const shown = all ? rows : rows.slice(0, FIRST);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-3 border-y border-border py-3">
        <label className="relative flex min-w-[16rem] flex-1 items-center sm:max-w-sm">
          <span className="sr-only">Search datasets</span>
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-ink-muted" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or source"
            className="w-full rounded-lg border border-border bg-card py-2 pl-9 pr-3 text-body-sm text-ink placeholder:text-ink-muted"
          />
        </label>
        <IndustryMenu value={field} options={INDUSTRY_OPTIONS} onChange={setField} />
        <p className="text-body-sm tabular-nums text-ink-muted sm:ml-auto" aria-live="polite">
          {rows.length} of {BOARD_ROWS.length} datasets
        </p>
      </div>
      {rows.length === 0 ? (
        <p className="text-body text-ink-secondary">No dataset matches. Try another name, or all industries.</p>
      ) : (
        <ScrollX>
          <table className={`w-full min-w-[68rem] text-left text-body-sm ${STICKY_FIRST}`}>
            <caption className="sr-only">Datasets on the board, highest readiness first, with predictive signal where a label is declared</caption>
            <thead>
              <tr className="border-b border-ink">
                <Head>Dataset</Head>
                <Head>Industry</Head>
                <Head>Source</Head>
                <Head>Readiness</Head>
                <Head>Predictive signal</Head>
                <Head>Rows</Head>
                <Head>Picked as</Head>
                <Head>State</Head>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.key} className="border-b border-border align-top">
                  <th scope="row" className="py-3 pr-4 font-normal">
                    <DatasetName row={r} />
                  </th>
                  <td className="py-3 pr-4 text-ink-secondary">{FIELD_LABEL[r.field]}</td>
                  <td className="py-3 pr-4">
                    <span className="block text-ink">{r.source ?? 'Not recorded'}</span>
                    {r.ref && <span className="block max-w-[14rem] break-words text-ink-muted">{r.ref}</span>}
                  </td>
                  <td className="py-3 pr-4">
                    <ScoreCell score={r.score} />
                  </td>
                  <td className="py-3 pr-4">
                    <LabelSignalCell rowKey={r.key} />
                  </td>
                  <td className="py-3 pr-4 tabular-nums text-ink">{r.rows ? fmt(r.rows) : 'Not confirmed'}</td>
                  <td className="py-3 pr-4 text-ink-secondary">{r.group ? `Known ${r.group}` : 'Not labelled'}</td>
                  <td className="py-3 text-ink-secondary">{STATE[r.state]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollX>
      )}
      <p className="mt-4 max-w-prose text-body-sm text-ink-muted">
        Predictive signal is the AUC of a model that predicts the declared label from the other columns, read from the released appraisal at one sample key. {SIGNAL_MEASURED} datasets declare a label.{' '}
        {SIGNAL_BAND_CROSSERS.length > 0 && `${joinNames(SIGNAL_BAND_CROSSERS)} fall in a different band under other sample keys.`}
      </p>
      {rows.length > FIRST && (
        <div className="mt-4">
          <TextButton onClick={() => setAll(!all)}>{all ? `Show the first ${FIRST}` : `Show all ${rows.length}`}</TextButton>
        </div>
      )}
    </>
  );
};

/** Dated results, newest first. */
const ResultsLog = ({ entries }) => (
  <ol className="grid gap-x-12 md:grid-cols-2">
    {entries.map((entry) => (
      <li key={entry.date} className="border-t border-border py-5">
        <h3 className="text-heading-lg text-ink">{entry.date}</h3>
        <p className="mt-1 text-body text-ink-secondary">{entry.text}</p>
        {entry.links && (
          <span className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
            {entry.links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                {...NEW_TAB}
                className="inline-flex items-center gap-1 rounded text-body-sm font-medium text-ink underline decoration-border underline-offset-4 hover:decoration-ink"
              >
                {l.label}
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="sr-only"> (opens in new tab)</span>
              </a>
            ))}
          </span>
        )}
      </li>
    ))}
  </ol>
);

const BenchmarksPage = () => {
  usePageMeta({ ...PAGE_META['/benchmarks'], path: '/benchmarks' });

  // A link to a result inside a closed expander, such as #heldout9, opens it and scrolls to the result
  useEffect(() => {
    const reveal = () => {
      const id = window.location.hash.slice(1);
      const target = id ? document.getElementById(id) : null;
      const details = target?.closest('details');
      if (!details || details.open) return;
      details.open = true;
      target.scrollIntoView();
    };
    reveal();
    window.addEventListener('hashchange', reveal);
    return () => window.removeEventListener('hashchange', reveal);
  }, []);

  return (
    <PageLayout>
      <PageHero
        title="How we test the appraisal"
        lede="An appraisal gives two readings. Readiness says how clean and well-formed a table is. Predictive signal says how well its other columns predict the label. We test both on public datasets whose quality was written down before scoring, and on models trained on clean and damaged copies, and we publish how each reading lined up, including where it got it wrong."
        actions={
          <>
            <CtaButton action="previewScore" />
            <Button href="#lookup" variant="standard">
              Look up a dataset
            </Button>
          </>
        }
        aside={
          <div className="lg:pl-8">
            <h2 className="text-body font-semibold text-ink">This run</h2>
            <dl className="mt-3 border-t border-border">
              {RUN.map(({ label, text }) => (
                <div key={label} className="border-b border-border py-4">
                  <dt className="text-body-sm text-ink-muted">{label}</dt>
                  <dd className="mt-1 text-body text-ink">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        }
      />

      <Section spacing="none" className="py-12 md:py-16" aria-labelledby="readings-summary">
        <SectionHeader id="readings-summary" title="What each reading shows" />
        <div className="grid gap-6 md:grid-cols-2">
          {LAYERS.map((layer) => (
            <Card key={layer.id} as="article" className="flex flex-col p-5 md:p-6">
              <p className="text-body font-semibold tabular-nums text-ink-secondary">{layer.eyebrow}</p>
              <h3 className="mt-1 text-heading-lg text-ink">{layer.summaryTitle}</h3>
              <p className="mt-3 text-body text-ink-secondary">{layer.lede}</p>
              <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4">
                {layer.figures.slice(0, 2).map((f) => (
                  <div key={f.note} className="border-t-2 border-border pt-2">
                    <dt className="sr-only">{f.note}</dt>
                    <dd className="text-[2rem] font-semibold leading-none tabular-nums text-ink">{f.value}</dd>
                    <dd className="mt-2 text-body-sm text-ink-secondary">{f.note}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-auto pt-6">
                <Button href={`#${layer.id}`} variant="standard">
                  {layer.jump}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </Section>

      <Section spacing="none" className="py-12 md:py-16" aria-labelledby="two-readings">
        <SectionHeader id="two-readings" title="Wrong labels lower predictive signal. Repeated rows lower readiness." />
        <Card as="figure" aria-labelledby="two-readings" className="p-5 md:p-6">
          <div className="grid gap-10 md:grid-cols-2 [&>*]:min-w-0">
            <div>
              <h3 className="text-body font-semibold text-ink">
                {BRIDGE.wrongLabels.table}, {BRIDGE.wrongLabels.rows} rows
              </h3>
              <p className="mt-1 text-body-sm text-ink-muted">
                With {BRIDGE.wrongLabels.steps.slice(0, -1).map((t) => t.label).join(', ')} and {BRIDGE.wrongLabels.steps.at(-1).label} of the answers replaced.
              </p>
              <div className="mt-4 space-y-5">
                {['readiness', 'signal'].map((reading) => (
                  <ReadingPanel
                    key={reading}
                    steps={BRIDGE.wrongLabels.steps}
                    reading={reading}
                    ariaLabel={`${BRIDGE.wrongLabels.table} table, ${reading === 'readiness' ? 'readiness' : 'predictive signal'}: ${BRIDGE.wrongLabels.steps.map((t) => `${t.label} replaced, ${reading === 'readiness' ? t.readiness : t.signal}`).join('; ')}`}
                  />
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-body font-semibold text-ink">
                {BRIDGE.repeatedRows.table}, {BRIDGE.repeatedRows.notes} notes
              </h3>
              <p className="mt-1 text-body-sm text-ink-muted">
                Kept as one row per note and as {fmt(BRIDGE.repeatedRows.rows)} rows.
              </p>
              <div className="mt-4 space-y-5">
                {['readiness', 'signal'].map((reading) => (
                  <ReadingPanel
                    key={reading}
                    steps={BRIDGE.repeatedRows.steps}
                    reading={reading}
                    ariaLabel={`${BRIDGE.repeatedRows.table} table, ${reading === 'readiness' ? 'readiness' : 'predictive signal'}: ${BRIDGE.repeatedRows.steps.map((t) => `${t.label}, ${reading === 'readiness' ? t.readiness : t.signal}`).join('; ')}`}
                  />
                ))}
              </div>
            </div>
          </div>
          <More>
            <p>{`Two of the tables built from the 2,090 notes of a public medical-calculator dataset: the note's values as columns, the answer as the label. Wrong labels: ${BRIDGE.wrongLabels.steps[1].label} and ${BRIDGE.wrongLabels.steps[2].label} of the answers replaced by another answer of the same calculator, three copies each; the predictive signal shown is their mean, over a range of ${BRIDGE.wrongLabels.steps[1].range.join(' to ')} and ${BRIDGE.wrongLabels.steps[2].range.join(' to ')} across the copies. Readiness stays at 98 on every copy because it charges label conflicts in proportion to how finely a table's columns tell rows apart, and the ${BRIDGE.wrongLabels.table} inputs are coarse, so it cannot tell damage from natural label noise there. Repeated rows: one row per note scores ${BRIDGE.repeatedRows.steps[0].readiness}; keeping every row (${fmt(BRIDGE.repeatedRows.rows)} rows for ${BRIDGE.repeatedRows.notes} notes) scores ${BRIDGE.repeatedRows.steps[1].readiness}, and predictive signal reads the same. Both appraised by ${LAST_V}.0 with the label column declared; development readings, not a held-out test.`}</p>
          </More>
        </Card>
      </Section>

      <Section spacing="none" id="training-data" className="pb-12 md:pb-16" aria-labelledby="training-data-title">
        <SectionHeader
          id="training-data-title"
          title="Predictive signal picks the cleaner half of a training set"
          lede="Take ten blocks of training rows, half of them with wrong labels. Keep the five a reading ranks highest, train a model on them, and compare it with a model trained on five random blocks."
        />
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="lg:col-span-2">
            <ChartCard
              id="selection-gain"
              title="The five blocks predictive signal picks beat five random blocks; the blocks readiness picks gain little"
              note={`Predictive signal picked no wrong-label block in ${SELECTION.fb.pools} of ${SELECTION.fb.pools} pools. Gain over a random pick, in macro AUC on clean test rows. Half the data, picked by predictive signal, also beat all ten blocks at 30%.`}
              legend={
                <>
                  <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.ready.bg}`} />}>Predictive signal, interval above 0</Key>
                  <Key swatch={<span className="h-2.5 w-2.5 rounded-full bg-ink-secondary" />}>Readiness, interval above 0</Key>
                  <Key swatch={<span className="h-2.5 w-2.5 rounded-full border-2 border-ink-secondary" />}>Interval includes 0</Key>
                  <Key swatch={<span className="h-3 w-0.5 bg-ink-muted" />}>95% interval</Key>
                </>
              }
              footer={
                <>
                  <p>
                    Phase F-b: four tables (1486_nomao, adult_census, bank_marketing, hotel_reservations), five block seeds each, a pool of ten blocks of 700 rows per seed, half with{' '}
                    30% of labels flipped, and again at 15%; a gradient-boosted tree and a logistic regression, scored on 3,000 clean test rows. Intervals are from a bootstrap over the four tasks.
                    Readiness does not read the label. At 15%, readiness is above random by a small margin ({GAIN(SELECTION.fb.groups[2].readiness[0])} and {GAIN(SELECTION.fb.groups[3].readiness[0])}); against all ten
                    blocks, predictive signal’s five are above under both models at 30% (shown) and, at 15%, above under the tree model (+0.005) and level under the linear model. On eleven more tables at 30%, read under the tree model only, predictive signal gained +0.047 [+0.035, +0.060].
                  </p>
                  <p className="mt-3">
                    The pools are built with a fixed share of damaged blocks, so these are tables where the wrong labels are known; the result says predictive signal sees that damage, not how often real tables carry it.
                  </p>
                </>
              }
            >
              <GainRows
                groups={[...GAIN_ROWS, ...VS_ALL_ROWS]}
                domain={[-0.02, 0.07]}
                ticks={[-0.02, 0, 0.02, 0.04, 0.06]}
                digits={3}
                tickLabel={(t) => (t === 0 ? '0' : GAIN(t).replace(/0$/, ''))}
              />
            </ChartCard>
          </div>

          <ChartCard
            id="selection-llm"
            title={`A fine-tuned 2B model scores ${SELECTION.llm2.gap[0].toFixed(1)} points higher on the blocks predictive signal picks`}
            note={`Qwen3.5-2B, ${SELECTION.llm2.pooled.signal}% against ${SELECTION.llm2.pooled.random}% on 600 questions from two tables, each training item repeated three times (F-LLM-2). ${SELECTION.llm2.collapsed} of ${SELECTION.llm2.of} runs collapse to one class. Predictive signal’s pick is level with all ten blocks (${SELECTION.llm2.pooled.all}%; ${GAIN1(SELECTION.llm2.vsAll[0])} points, interval ${GAIN1(SELECTION.llm2.vsAll[1])} to ${GAIN1(SELECTION.llm2.vsAll[2])}) on half the rows (${fmt(SELECTION.llm2.half.rows)} against ${fmt(SELECTION.llm2.all.rows)}) and half the steps (${SELECTION.llm2.half.steps} against ${SELECTION.llm2.all.steps}).`}
            legend={
              <>
                <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.ready.bg}`} />}>Gain, points of accuracy</Key>
                <Key swatch={<span className="h-3 w-0.5 bg-ink-muted" />}>95% interval</Key>
              </>
            }
            footer={`F-LLM-2: hotel_reservations and house16, three block seeds each (4 to 6), two training seeds. The gap is predictive signal’s pick minus a random pick, or minus all ten blocks; the interval is from resampling the 600 questions, and the detectable gap is ${SELECTION.llm2.detectable} points against a random pick and ${SELECTION.llm2.detectableVsAll} against all ten. The interval is pooled; each table’s gap is a point. Accuracy by table, predictive signal’s pick against a random pick (all ten blocks): hotel_reservations ${SELECTION.llm2.tables[0].signal}% against ${SELECTION.llm2.tables[0].random}% (${SELECTION.llm2.tables[0].all}%), house16 ${SELECTION.llm2.tables[1].signal}% against ${SELECTION.llm2.tables[1].random}% (${SELECTION.llm2.tables[1].all}%). A random five of ten blocks holds 12% to 17% wrong labels, so the comparison is clean data against about 15% damage. One small model, one method, two tables.`}
          >
            <GainRows groups={LLM_ROWS} domain={[-2, 6]} ticks={[-2, 0, 2, 4, 6]} digits={1} valuesWidth="8.5rem" tickLabel={(t) => String(t)} axisTitle="points of accuracy" />
            <More label="The first test, without repeated items (F-LLM)">
              <p>
                {`F-LLM trained on each item once, block seeds 1 to 3, on the same two tables: predictive signal’s pick ${SELECTION.llm.pooled.signal}% against ${SELECTION.llm.pooled.random}% for a random pick, a gap of ${GAIN1(SELECTION.llm.pooled.gap[0])} points, interval ${GAIN1(SELECTION.llm.pooled.gap[1])} to ${GAIN1(SELECTION.llm.pooled.gap[2])}. Part of that gain is that clean data kept this small model from collapsing to the majority class: ${SELECTION.llm.collapsed.random + SELECTION.llm.collapsed.signal} of ${SELECTION.llm.collapsed.of * 2} runs collapsed, ${SELECTION.llm.collapsed.random} of ${SELECTION.llm.collapsed.of} on a random pick against ${SELECTION.llm.collapsed.signal} of ${SELECTION.llm.collapsed.of} on predictive signal’s pick. By table, hotel_reservations ${SELECTION.llm.tables[0].signal}% against ${SELECTION.llm.tables[0].random}% (majority rate ${SELECTION.llm.tables[0].majority}%) and house16 ${SELECTION.llm.tables[1].signal}% against ${SELECTION.llm.tables[1].random}% (${SELECTION.llm.tables[1].majority}%). Repeating each item three times stopped the collapse and lifted the random pick more than predictive signal’s pick, which is why the gap above is smaller. The two tests used different block seeds.`}
              </p>
            </More>
          </ChartCard>

          <ChartCard
            id="selection-cleanml"
            title="On CleanML damage no pick beat random, because clean blocks barely helped these models"
            note={`Phase F: 12 tasks, two models each. Training on the five clean blocks instead of five random blocks raised the macro AUC by enough to count on ${SELECTION.phaseF.headroomPairs} of ${SELECTION.phaseF.pairs} task and model pairs, so there was nothing for a pick to find.`}
            legend={
              <>
                <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.ready.bg}`} />}>Interval above 0 on four or more of five seeds</Key>
                <Key swatch={<span className={`h-2.5 w-2.5 rounded-full border-[1.75px] ${BAND_COLOR.ready.border}`} />}>Fewer</Key>
              </>
            }
            footer={`Each dot is one task: the mean gain of the five clean blocks over five random blocks, over five block seeds. ${PHASE_F_TOP[0].task} under the ${PHASE_F_TOP[0].model} model (${GAIN(PHASE_F_TOP[0].value)}, ${PHASE_F_TOP[0].seeds} of 5 seeds) is the one pair that counts; the next largest is ${PHASE_F_TOP[1].task} under the ${PHASE_F_TOP[1].model} model (${GAIN(PHASE_F_TOP[1].value)}, ${PHASE_F_TOP[1].seeds} of 5), below the bar. No pick by predictive signal, readiness or both beat a random pick on any of the 12 tasks. On the three wrong-label tasks, where every flip goes from the majority class to the other, predictive signal’s five held a damaged block in 7 of 15 pools (11 blocks): mislabel_Credit_major 0.0 per pool against 2.2 for random, mislabel_EEG_major 1.8 against 2.6 and mislabel_USCensus_major 0.4 against 2.8. The Track T and language-model pools flipped labels chosen uniformly at random. Using all ten blocks beat every five-block pick.`}
          >
            <HeadroomStrip tasks={SELECTION.phaseF.tasks} />
          </ChartCard>
        </div>
      </Section>

      <LayerBand layer={LAYERS[0]} />

      <Section spacing="none" className="py-12 md:py-16" aria-labelledby={LAYERS[0].id}>
        <div className="space-y-6">
          <ChartCard
            id="chart-agreement"
            title="Known good against known dirty"
            note={`Every labelled dataset on the board under ${LAST_V}, split by band. The rules were tuned on these files, so this shows fit, not proof.`}
            shown={`${GOOD_AT_90} of ${GOOD.length} good at 90+, ${DIRTY_UNDER_70} of ${DIRTY.length} dirty under 70`}
            legend={BAND_LEGEND}
          >
            <AgreementBars />
            <More label={`Where the score disagreed (${MISSES.length})`}>
              <MissTable />
            </More>
          </ChartCard>

          <ChartCard
            id="chart-pairs"
            title="Same table, before and after cleaning"
            note={`${PAIRS.filter((p) => p.src === 'Raha').length} Raha and ${PAIRS.filter((p) => p.src === 'CleanML').length} CleanML pairs: one copy with known errors, one cleaned by the benchmark's authors. Clean higher in ${PAIRS_HIGHER} of ${PAIRS.length}, level in ${PAIRS_LEVEL.length}, lower in ${PAIRS_LOWER}.`}
            shown={`${PAIRS.length} pairs`}
            legend={
              <>
                <Key swatch={<span className="h-3 w-3 rounded-full border-[1.75px] border-ink-secondary" />}>Copy with errors</Key>
                <Key swatch={<span className={`h-3 w-3 rounded-full ${BAND_COLOR.ready.bg}`} />}>Cleaned copy, in its band&rsquo;s colour</Key>
              </>
            }
            footer={`A second set, not these pairs: in the release's research table, on the ${LAYER1.cleanml.counted} of ${LAYER1.cleanml.pairs} CleanML pairs with enough damage to count, the fall in score follows the share of cells the authors changed with a rank correlation of ${LAYER1.cleanml.rankCorrelation} (0.13: ${LAYER1.cleanml.before}). A cleaned copy can still score low: the authors fixed the errors they listed, and the score counts every problem it finds. Level pairs: ${list(
              PAIRS_LEVEL.map((p) => `${p.name} (${p.errors})`)
            )}. ${BOARD_PAIRS.length - PAIRS.length} more pairs, whose errors the benchmarks didn't label, aren't counted.`}
          >
            <PairsChart />
          </ChartCard>
        </div>
        <div className="mt-6">
          <ChartCard
            id="attacks-0-14"
            title="Attack cases"
            note={`Files built to raise a score they should not get; each break found becomes a case. ${LAST_V} on its suite, and earlier versions on the cases they ran.`}
            legend={
              <>
                <Key swatch={<span className={`h-3 w-3 rounded-[3px] ${BAND_COLOR.ready.bg}`} />}>Held</Key>
                <Key swatch={<span className={`h-3 w-3 rounded-[3px] border-[1.75px] ${BAND_COLOR.serious.border}`} />}>Missed</Key>
              </>
            }
            footer={`Property cases must hold for a version to ship: ${LAST_V} holds all ${LAYER1.attacks.propertyOf}, against ${LAYER1.attacks.before} for 0.13. The one design case missed is a label column chosen by name or position. The earlier columns are the ${ATTACK_CASES.judged[ATTACK_CASES.judged.length - 1]} must-pass cases written up to 0.11, counted where a version reports what the case checks; each case was written after a break was found in an earlier version, so later versions closing them is not a contest on equal terms.`}
          >
            <AttackGrid
              property={LAYER1.attacks.property}
              propertyOf={LAYER1.attacks.propertyOf}
              design={LAYER1.attacks.design}
              designOf={LAYER1.attacks.designOf}
              earlier={ATTACK_CASES.passed.map((passed, i) => ({ version: BOARD_VERSIONS[i].version, passed, judged: ATTACK_CASES.judged[i] }))}
            />
          </ChartCard>
        </div>
        <div className="mt-6">
          <ChartCard
            id="heldout-0-14"
            title="Held-out sets"
            note={`Files picked after a version was frozen and labelled before download. No held-out set has scored ${LAST_V} yet. Its rings here are development readings on sets 7 and 9, taken after those sets were seen, so they carry no claim; on set 9 it is level with ${HELD_V} on every mark. The dashed line is the mark a version needed; a point below it missed.`}
            legend={
              <>
                <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.ready.bg}`} />}>Frozen before the set</Key>
                <Key swatch={<span className={`h-2.5 w-2.5 rounded-full border-[1.75px] ${BAND_COLOR.ready.border}`} />}>Built after it was seen</Key>
                <Key swatch={<span className="h-3 w-0.5 bg-ink-muted" />}>95% interval</Key>
              </>
            }
            footer={`Set 9: ${HELDOUT9.good} known-good and ${HELDOUT9.dirty} known-dirty files, ${HELDOUT9.twins} copies with errors added and ${HELDOUT9.checks} automatic-check cases; intervals from 10,000 resamples of the datasets. Sets 7 and 8: good and dirty pairs in order on 28 files and on the 66 set 8 files that could be rebuilt unchanged. Samples: ${STABILITY.draws} draws of 100 to 10,000 rows from five datasets, held when in the full file's band and within 5 points. Every result, and sets 10 to 15, is in the past versions below.`}
          >
            <MarkIntervals marks={SET9_MARKS} versions={BOARD_VERSIONS.map((v) => v.version)} seen={SET9_SEEN} />
            <div className="mt-8 grid gap-8 border-t border-border pt-6 md:grid-cols-2 [&>*]:min-w-0">
              <figure>
                <figcaption className="text-body-sm font-medium text-ink">Sets 7 and 8: good and dirty pairs in order</figcaption>
                <SetLines
                  versions={BOARD_VERSIONS.map((v) => v.version)}
                  seen={SET9_SEEN}
                  series={[
                    { label: 'Set 7', values: [...HELDOUT7_PAIRS.map(parseFloat), LAYER1.heldout.set7GoodAboveDirtyPct] },
                    { label: 'Set 8', values: HELDOUT8_PAIRS.map(parseFloat) },
                  ]}
                />
              </figure>
              <StabilityGrid
                held={LAYER1.heldout.stabilityHeld}
                draws={LAYER1.heldout.stabilityDraws}
                version={LAST_V}
                earlier={STABILITY.held.map((held, i) => ({ version: BOARD_VERSIONS[i].version, held }))}
              />
            </div>
          </ChartCard>
        </div>
        <More label="More charts and the past versions' tests" className="mt-6 rounded-2xl border border-border p-5 md:p-6">
          <div className="space-y-6 pt-2">
        <ChartCard
          id="chart-dots"
          title="Every dataset under every version"
          note={`The board's ${LABELLED.length} labelled datasets, scored by each version from ${FIRST_V} to ${LAST_V}. Above each column, how often it put known-good above known-dirty.`}
          legend={
            <>
              <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.ready.bg}`} />}>Known good, left</Key>
              <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.serious.bg}`} />}>Known dirty, right</Key>
              <Key swatch={<span className="h-0 w-4 border-t border-dashed border-ink-muted" />}>70 and 90</Key>
            </>
          }
          footer={`Each file was labelled known good or known dirty before scoring. Within its half of a column a dot's sideways place only separates files with the same score. A file a version could not read has no dot in that column. ${FIRST_V} scored almost every file low; from 0.7 on, most known-good files sit at 90 or above.`}
        >
          <ScrollX end>
            <VersionDots versions={BOARD_VERSIONS} rows={LABELLED} />
          </ScrollX>
        </ChartCard>
          <ChartCard
            id="chart-versions"
            title="Rank by version"
            note={`The ${MOVERS.length} datasets whose rank moved most from ${FIRST_V} to ${LAST_V}. Point at a rank for its score.`}
            shown={`${MOVERS.length} of ${LABELLED.length} labelled datasets`}
            legend={
              <>
                <Key swatch={<span className={`h-0.5 w-4 rounded-full ${BAND_COLOR.ready.bg}`} />}>Known good</Key>
                <Key swatch={<span className={`h-0.5 w-4 rounded-full ${BAND_COLOR.serious.bg}`} />}>Known dirty</Key>
              </>
            }
            footer={`The ${MOVERS.length / 2} known-good and ${MOVERS.length / 2} known-dirty datasets whose rank moved most from ${
              BOARD_VERSIONS[0].version
            } to ${BOARD_VERSIONS[BOARD_VERSIONS.length - 1].version}, ranked among themselves; tied datasets share a rank. The percentages cover all ${
              BOARD_VERSIONS[0].good + BOARD_VERSIONS[0].dirty
            } labelled files: the ${BOARD_VERSIONS[0].good} known-good datasets, and ${BOARD_VERSIONS[0].dirty} known-dirty files made of the board's ${
              DIRTY_ALL.length
            } known-dirty datasets (${DIRTY_ALL.length - DIRTY.length} shown without a score) and the copy with errors from each of the ${
              BOARD_MARKS.pairs
            } research pairs. ${FIRST_V} was the score live before 0.10. Every version since was tuned on this corpus, so the climb from ${pct(
              BOARD_VERSIONS[0].goodAboveDirtyPct
            )} to ${pct(BOARD_VERSIONS[BOARD_VERSIONS.length - 1].goodAboveDirtyPct)} shows fit, not accuracy: on files none of them had seen, every version from ${FIRST_V} to ${LAST_TESTED} put the good file higher in ${span(
              HELDOUT9.goodAboveDirtyRange
            )} of pairs (held-out sets, below).`}
          >
            <VersionRanks />
          </ChartCard>
          <ChartCard
            id="chart-size"
            title="Readiness against size"
            note="One dot per labelled dataset with a confirmed row count. Known good should sit near the top, known dirty lower."
            shown={`${SIZED.length} datasets`}
            legend={
              <>
                <Key swatch={<span className="h-2.5 w-2.5 rounded-full bg-ink-secondary" />}>Known good</Key>
                <Key swatch={<span className="h-2.5 w-2.5 rounded-full border-[1.75px] border-ink-secondary" />}>Known dirty</Key>
                {BAND_LEGEND}
              </>
            }
          >
            <SizeScatter />
          </ChartCard>
          <div id="past-versions" className="space-y-6 pt-2">
            <p>
              Held-out sets were picked after the versions they test were frozen and labelled before download. Set 9 tests{' '}
              {FIRST_V} to {LAST_TESTED}; sets 10 to 15 test {LAST_TESTED}, 0.12 and {HELD_V}.
            </p>
        <ChartCard
            id="heldout9"
            title={`Held-out set 9: ${FIRST_V} to ${HELD_V} on the same files`}
            note={`${HELDOUT9.good} known-good, ${HELDOUT9.dirty} known-dirty and ${HELDOUT9.usable} usable real exports (usable files have only small documented defects, are expected to score 70 to 89 and sit outside the marks), ${HELDOUT9.twins} copies of clean files with errors added and ${HELDOUT9.checks} automatic-check cases, picked after ${FIRST_V} to ${LAST_TESTED} were frozen, labelled before download and scored once by each. 0.12 and ${HELD_V} were scored once on the same frozen copies; they were built after the set had been seen, so for them it shows fit. A file a version cannot read meets no mark. Figures in bold met the mark.`}
            shown={`${HELD_VERSIONS.length} versions`}
            footer={`No version met all five marks. Every version from 0.7 puts good files at 90 or more where ${FIRST_V} puts none. ${LAST_TESTED} keeps more dirty files under 70 than any version from 0.7, clearly more than 0.7, 0.9 and 0.10; ${FIRST_V} keeps ${
              HELDOUT9.marks[1].values[0]
            }, because it scores almost every file low. On ranking good above dirty no version from ${FIRST_V} to ${LAST_TESTED} is clearly ahead of ${FIRST_V}: they range from ${span(
              HELDOUT9.goodAboveDirtyRange
            )}, with a margin of about 10 points either way, and the one clear difference is 0.10 and ${LAST_TESTED} ahead of 0.9. Only ${LAST_TESTED} and later have automatic checks, so only they can meet that mark. 0.12 and ${HELD_V}, built after the set was seen, put the good file higher in ${HELDOUT9.marks[2].values[6]} and ${HELDOUT9.marks[2].values[7]} of pairs.`}
          >
            <VersionTable caption={`Versions ${FIRST_V} to ${HELD_V} of the score on held-out set 9`} rows={HELDOUT9_ROWS} versions={HELD_VERSIONS} />
          </ChartCard>
          <div className="mt-6">
            <ChartCard
              id="intervals"
              title="Held-out set 9: how sure each figure is"
              note="The same marks as shares, each with the range its 95% interval covers. A difference between two versions is clear only when the interval of that difference leaves out zero."
              shown={`${HELD_VERSIONS.length} versions`}
              footer={`The intervals come from drawing the datasets again 10,000 times, a copy with errors added staying with its original. The clear differences: every version from 0.7 puts more good files at 90 than ${FIRST_V}, and 0.8 fewer than 0.7. ${FIRST_V} keeps more dirty files under 70 than 0.7 to 0.10, 0.9 fewer than 0.8, and ${LAST_TESTED} more than 0.7, 0.9 and 0.10. 0.10 and ${LAST_TESTED} rank good above dirty higher than 0.9. 0.10 and ${LAST_TESTED} keep more clean originals at or above their copies than 0.8 and 0.9, and ${FIRST_V} more than 0.8. No other difference among ${FIRST_V} to ${LAST_TESTED} is clear, and that includes each of them against ${FIRST_V} on ranking good above dirty. 0.12 and ${HELD_V}, built after the set was seen: ${HELD_V} ranks good above dirty higher than ${LAST_TESTED} and 0.12 and puts more good files at 90, and keeps fewer dirty files under 70.`}
            >
              <VersionTable caption={`Versions ${FIRST_V} to ${HELD_V} of the score on held-out set 9, with 95% intervals`} rows={HELDOUT9_INTERVAL_ROWS} versions={HELD_VERSIONS} />
            </ChartCard>
          </div>
          <ul className="mt-6">
            <li id="heldout10-12" className="max-w-3xl border-t border-border py-6">
              <h3 className="text-heading-lg text-ink">Held-out sets 10 to 15</h3>
              <p className="mt-2 text-body text-ink-secondary">
                Each registered and timestamped before download, then scored once by the versions it was made for.
                Good files ranked above dirty ones, with the difference and its 95% interval:
              </p>
              <ul className="mt-3 space-y-2 text-body text-ink-secondary">
                {HELDOUT_LATER.map((h) => (
                  <li key={h.set}>
                    {h.text ? (
                      <>{h.text} </>
                    ) : (
                      <>
                        <span className="text-ink">Set {h.set}</span> ({h.good} good, {h.dirty} dirty): {h.base} {pct(h.pct[0])},{' '}
                        {h.later} {pct(h.pct[1])}, difference {h.diff}.{h.note ? ` ${h.note}` : ''}{' '}
                      </>
                    )}
                    <a className="underline underline-offset-2 hover:text-ink" href={`${RESEARCH}/tree/main/heldout${h.set}`} target="_blank" rel="noopener noreferrer">
                      Set {h.set} on GitHub
                    </a>
                  </li>
                ))}
              </ul>
            </li>
            <li id="heldout8" className="max-w-3xl border-t border-border py-6">
              <h3 className="text-heading-lg text-ink">Held-out set 8</h3>
              <p className="mt-2 text-body text-ink-secondary">
                32 known-good and 23 known-dirty real exports in CSV, TSV, JSON and JSONL, from 11 industries and 8 languages,
                labelled before download and scored once on 0.11 and 0.10. 0.11 met three of its five marks: all 23 dirty files
                scored under 70, no copy with errors added outscored its original, and all 10 automatic-check cases found what
                was written down. It missed two: 9 of 32 good files scored 90 or more (26 needed), and good files ranked above
                dirty ones in {pct(HELDOUT8_REGISTERED.goodAboveDirtyPct)} of pairs (90% needed; 95% interval{' '}
                {span(HELDOUT8_REGISTERED.goodAboveDirtyInterval)}). 0.10 missed the same two. Most good files lost points for blanks that
                are blank by design, such as optional fields and footnote columns, and for letters in ID and code columns.
              </p>
              <p className="mt-3 text-body text-ink-secondary">
                0.6 to 0.9, frozen before set 8 existed, were scored later on the {HELDOUT8_REBUILT.files} files that could be
                rebuilt unchanged. They put the good file higher in {span(HELDOUT8_REBUILT.goodAboveDirtyPct.slice(0, 4))} of
                pairs, against {list(HELDOUT8_REBUILT.goodAboveDirtyPct.slice(4).map(pct))} for 0.10 and 0.11. Their reader opens
                fewer formats: with the 7 files it could not open converted to plain CSV, 0.7 to 0.9 reach{' '}
                {span(HELDOUT8_REBUILT.goodAboveDirtyPctConverted.slice(1, 4))}.
              </p>
              <p className="mt-3 text-body text-ink-secondary">
                With 95% intervals, 0.6 to 0.9 cover {span(HELDOUT8_REBUILT.goodAboveDirtyInterval.slice(0, 4).flat())} and 0.10
                and 0.11 cover {span(HELDOUT8_REBUILT.goodAboveDirtyInterval.slice(4).flat())}. 0.10
                and 0.11 rank good above dirty clearly better than 0.7 to 0.9 on these {HELDOUT8_REBUILT.files} files, but on the{' '}
                {HELDOUT8_REBUILT.readByAll} files every version can open that gap is no longer clear: most of it comes from opening
                more formats.
              </p>
            </li>

          </ul>
        <div className="mt-6">
            <ChartCard
              id="chart-every-test"
              title={`${FIRST_V} to ${HELD_V} on the same tests`}
              note={`The same files for every version. From 0.8 to ${LAST_TESTED} each version passes more attack cases than the one before, and every version since ${FIRST_V} holds its score better on smaller samples; on set 9, none of ${FIRST_V} to ${LAST_TESTED} ranks good above dirty clearly better than ${FIRST_V}. 0.12 and ${HELD_V} score from the data alone and pass ${ATTACK_CASES.passed[6]} and ${ATTACK_CASES.passed[7]} of the same attack cases; ${HELD_V} keeps ${STABILITY.held[7]} of the ${STABILITY.draws} samples.`}
              shown={`${HELD_VERSIONS.length} versions`}
              footer={`The attack cases grew with the versions: each was written after a break was found in an earlier version, and ${LAST_TESTED} was frozen on all ${
                ATTACK_CASES.judged[ATTACK_CASES.judged.length - 1]
              }, so that row shows later versions closing breaks found earlier, not a contest on equal terms. 0.11, 0.12 and ${HELD_V} ran the cases on the same inputs, with no declarations, so the ${ATTACK_CASES.failedByAll} cases that need one fail for all three. With about a hundred labelled files, the share of pairs in order on unseen files is uncertain by about 10 points either way for every version.`}
            >
              <VersionTable caption={`Versions ${FIRST_V} to ${HELD_V} of the score on the same tests`} rows={EVERY_TEST} versions={HELD_VERSIONS} />
            </ChartCard>
          </div>
          </div>
          </div>
        </More>
        <p className="mt-4 text-body-sm text-ink-muted">
          <a className="underline underline-offset-2 hover:text-ink" href={RELEASE_PAGE} {...NEW_TAB}>
            The {LAST_V} release record
          </a>{' '}
          has every figure and how it was measured.
        </p>
      </Section>

      <LayerBand layer={LAYERS[1]} />

      <Section spacing="none" className="py-12 md:py-16" aria-labelledby={LAYERS[1].id}>
        <div className="mb-6">
          <ChartCard
            id="signal-points-lost"
            title="What damage costs a model, and what predictive signal sees"
            note="Language models fine-tuned on the same 29 tables, clean and damaged. Above, mean accuracy; below, the training set's mean predictive signal. Across, the share of rows damaged: 0 to 80% for the 1.7B, 0 to 30% for the 9B."
            legend={
              <>
                <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.serious.bg}`} />}>Accuracy, wrong labels</Key>
                <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.ready.bg}`} />}>Predictive signal, wrong labels</Key>
                <Key swatch={<span className="h-2.5 w-2.5 rounded-[2px] border-[1.75px] border-ink-secondary" />}>Blank cells, another damage</Key>
                <Key swatch={<span className="h-2.5 w-2.5 rotate-45 border-[1.75px] border-ink-secondary" />}>Duplicated rows, another damage</Key>
              </>
            }
            footer="From the 0.14 confirmation, B9 (8 December 2026): mean row accuracy on each set, and the sets appraised by 0.14. The clean sets and wrong labels at 30% (both models), 60% and 80% (1.7B) ran on two seeds, the other sets on one, so there are no intervals. Blank cells and duplicated rows are other damages, each at 30% of rows, drawn at 30% and not joined to the wrong-label line. Predictive signal falls as wrong labels rise, with one swap: the 1.7B's 80% set reads above its 60% set (0.619 against 0.547). The run report records the swap without a cause. More damage types and rates are pending the training study."
          >
            <div className="grid gap-8 md:grid-cols-2 [&>*]:min-w-0">
              {TRAINING_SETS.map((m) => (
                <DamageChart key={m.model} model={m.model} sets={m.sets} />
              ))}
            </div>
          </ChartCard>
        </div>
        <div className="space-y-6">
          <ChartCard
            id="signal-rank"
            title="Predictive signal orders the 9B model's training sets as the model does; readiness does not"
            note={`Spearman rank correlation with each model's mean accuracy over its five training sets, damages mixed. The 1.7B model: predictive signal ${RANK_17B.signal}, readiness ${RANK_17B.score}. Readiness ranks the 9B's blank and duplicated sets lowest, though the model learns more from them than from 30% wrong labels.`}
            legend={
              <>
                <Key swatch={<span className="h-2.5 w-2.5 rounded-full bg-ink-secondary" />}>Readiness</Key>
                <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.ready.bg}`} />}>Predictive signal</Key>
              </>
            }
            footer="Spearman rank correlation from B9 of the 0.14 confirmation, on 0.14. Five sets per model, so one swapped pair moves it a long way, and a random order reaches 0.9 or better about 1 time in 24 (5 of the 120 orders). On 0.13 predictive signal read 0.9 on the 9B too."
          >
            <RankDots rows={RANK_AGREEMENT.map((r) => ({ ...r, model: `${r.model} model` }))} />
          </ChartCard>

          <ChartCard
            id="signal-harm"
            title="Within one kind of damage, readiness orders pairs more often than predictive signal"
            note="Two copies of one table, each with one kind of damage. Share of pairs each reading orders as a tree model trained on each copy does; 50% is chance. A pair is graded only when the two copies have different accuracy and the reading orders them; tied pairs are left out, so each reading is graded on its own pairs."
            legend={
              <>
                <Key swatch={<span className="h-2.5 w-2.5 rounded-full bg-ink-secondary" />}>Readiness</Key>
                <Key swatch={<span className={`h-2.5 w-2.5 rounded-full ${BAND_COLOR.ready.bg}`} />}>Predictive signal</Key>
              </>
            }
            footer={`Predictive signal is how well the other columns predict the label, as an AUC: strong at ${(SIGNAL_BANDS.strong / 1e6).toFixed(3)} or more, moderate at ${(SIGNAL_BANDS.moderate / 1e6).toFixed(3)}. The tree model, risk arm, from the ${LAST_V} release record, which has the linear model and every reading. Duplicated rows give predictive signal nothing to order.`}
          >
            <AgreementDots rows={DAMAGE_AGREEMENT} />
          </ChartCard>



          <div className="lg:col-span-2">
            <ChartCard
              id="signal-separation"
              title="One column predicts the label"
              note={`A column that separates the labels almost perfectly is flagged: ${SEPARATION.planted.flagged} of ${SEPARATION.planted.of} planted copies of the label, ${SEPARATION.clean.flagged} of ${SEPARATION.clean.of} clean tables and ${SEPARATION.realFiles.flagged} of ${fmt(SEPARATION.realFiles.of)} real files.`}
              footer={
                <>
                  <p>
                    A copy of the label was planted as a number column and as a text column in {SEPARATION.planted.of} tables; it flagged {SEPARATION.planted.flagged} of
                    {SEPARATION.planted.of} for each copy and missed three whose smallest class has one row. The same tables clean,{' '}
                    {fmt(SEPARATION.realFiles.of)} real files and both sides of {SEPARATION.pairSides.of / 2} CleanML pairs show how often it fires without a planted copy.
                  </p>
                  <p className="mt-3">
                    The {SEPARATION.realFiles.flagged} real files it flagged, with the column that separates the labels. Tracing them, {SEPARATION.traceKinds.key} are a key or an
                    order that tracks the label, {SEPARATION.traceKinds.faultyLabel} a faulty saved label and {SEPARATION.traceKinds.feature} a real strong feature. The flag says what was
                    measured, one column alone separates the labels; it cannot tell a key from a copy.
                  </p>
                  <ul className="mt-3 grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
                    {SEPARATION.flaggedFiles.map(([file, column]) => (
                      <li key={file} className="min-w-0 break-words">
                        <span className="text-ink">{file}</span> <span className="text-ink-muted">{column}</span>
                      </li>
                    ))}
                  </ul>
                </>
              }
            >
              <SeparationBars {...SEPARATION} />
            </ChartCard>
          </div>
        </div>
      </Section>

      <Section spacing="none" id="lookup" className="pb-16 md:pb-24" aria-labelledby="lookup-title">
        <SectionHeader
          id="lookup-title"
          title="Look up a dataset"
          lede={`${BOARD_ROWS.length} datasets, each with its readiness and a link to its source. The ${SIGNAL_MEASURED} that declare a label column also show their predictive signal.`}
        />
        <Lookup />
      </Section>

      <Section spacing="none" id="method" className="border-t border-border py-16 md:py-24" aria-labelledby="method-title">
        <SectionHeader
          id="method-title"
          title="How the score works"
          lede={`Readiness is 100 times the product of ${CHECKS.length} checks, rounded down. ${METHOD.version}, live since ${METHOD.since}.`}
        />
        <ol className="grid gap-x-12 md:grid-cols-2">
          {CHECKS.map((c) => (
            <li key={c.name} className="border-t border-border py-4">
              <h3 className="text-heading-lg text-ink">{c.name}</h3>
              <More label="What it counts" className="mt-2">
                <p>{c.counts}</p>
                <p className="mt-2 text-ink-muted">{c.zero ? `Zero at ${c.zero}` : c.limit}</p>
              </More>
            </li>
          ))}
        </ol>
        <div id="method-label-signal" className="mt-12 grid gap-x-12 gap-y-6 border-t border-border pt-8 md:mt-16 md:grid-cols-2">
          <div>
            <h3 className="text-heading-lg text-ink">Predictive signal</h3>
            <p className="mt-2 max-w-md text-body text-ink-secondary">Predictive signal measures what a model can learn from the label. It does not change readiness.</p>
          </div>
          <dl className="divide-y divide-border-light border-y border-border-light">
            {LABEL_SIGNAL_RULES.map(([term, text]) => (
              <div key={term} className="grid gap-x-4 gap-y-1 py-3 sm:grid-cols-[8rem_1fr]">
                <dt className="text-body-sm text-ink-muted">{term}</dt>
                <dd className="text-body-sm text-ink">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Section spacing="none" id="how-we-test" className="pb-16 md:pb-24" aria-labelledby="how-we-test-title">
        <SectionHeader
          id="how-we-test-title"
          title="How each test is run"
          lede="So you can judge how far to trust each figure."
        />
        <ul className="grid gap-x-12 md:grid-cols-2">
          {HOW_WE_TEST.map((item) => (
            <li key={item.title} id={item.id} className="border-t border-border py-4">
              <h3 className="text-heading-lg text-ink">{item.title}</h3>
              <More label="How" className="mt-2">
                <p>{item.text}</p>
                {item.links && (
                  <span className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                    {item.links.map((l) => (
                      <a
                        key={l.href}
                        href={l.href}
                        {...NEW_TAB}
                        className="inline-flex items-center gap-1 rounded text-body-sm font-medium text-ink underline decoration-border underline-offset-4 hover:decoration-ink"
                      >
                        {l.label}
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="sr-only"> (opens in new tab)</span>
                      </a>
                    ))}
                  </span>
                )}
              </More>
            </li>
          ))}
        </ul>
      </Section>

      <Section spacing="none" id="changelog" className="pb-16 md:pb-24" aria-labelledby="changelog-title">
        <SectionHeader id="changelog-title" title="Results by date" />
        <ResultsLog entries={RESULTS_LOG.slice(0, 2)} />
        <More label={`Earlier results (${RESULTS_LOG.length - 2})`}>
          <ResultsLog entries={RESULTS_LOG.slice(2)} />
        </More>
      </Section>

      <Section spacing="none" className="pb-16 md:pb-24" aria-labelledby="next">
        <SectionHeader
          id="next"
          title="What comes next"
          lede="Benchmark the market: how industries and sources compare on clean, ready data. It needs a fair sample first, the same rule for every industry and source, set before any scoring, so no ranking reflects how we picked the files."
        />
      </Section>

      <PageClose
        id="close"
        title="See how ready your data is"
        lede="Preview your readiness in minutes. It never sets a price."
        actions={
          <>
            <CtaButton action="previewScore" />
            <CtaButton action="exploreDatasets" variant="standard" />
          </>
        }
      />
    </PageLayout>
  );
};

export default BenchmarksPage;
