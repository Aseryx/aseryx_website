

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

export const fmt = (n) => n.toLocaleString('en-US');

export const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const byDesc = (key) => (a, b) => (b[key] ?? -1) - (a[key] ?? -1) || a.name.localeCompare(b.name);

export const list = (words) => `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;

export const pct = (n) => `${n.toFixed(1).replace(/\.0$/, '')}%`;

export const span = (values) => `${pct(Math.min(...values))} to ${pct(Math.max(...values))}`;

export const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export const of = (counts, totals) => counts.map((n, i) => `${n} of ${Array.isArray(totals) ? totals[i] : totals}`);

/** Set 9's four marks as shares with intervals, 0.14 joining the pairs mark as a development reading without an interval. */
export const share = (needed) => (needed.endsWith('%') ? parseFloat(needed) : (100 * Number(needed.split(' of ')[0])) / Number(needed.split(' of ')[1]));
