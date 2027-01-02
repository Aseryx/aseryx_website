

/** Formatting helpers for /benchmarks. */

export const fmt = (n) => n.toLocaleString('en-US');

export const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const byDesc = (key) => (a, b) => (b[key] ?? -1) - (a[key] ?? -1) || a.name.localeCompare(b.name);

export const list = (words) => `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;

export const pct = (n) => `${n.toFixed(1).replace(/\.0$/, '')}%`;

export const span = (values) => `${pct(Math.min(...values))} to ${pct(Math.max(...values))}`;

export const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export const of = (counts, totals) => counts.map((n, i) => `${n} of ${Array.isArray(totals) ? totals[i] : totals}`);
