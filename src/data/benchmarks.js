/** Score bands, highest first. */
export const BANDS = [
  { id: 'ready', label: 'Ready', min: 90 },
  { id: 'usable', label: 'Usable', min: 70 },
  { id: 'cleaning', label: 'Needs cleaning', min: 50 },
  { id: 'serious', label: 'Serious', min: 0 },
];

export const bandOf = (score) => (score == null ? null : BANDS.find((b) => score >= b.min));

/**
 * The formula the method section describes: its public version, the day it entered the product
 * (RELEASE_DATE until the release sets it) and its calibration on the 439-file corpus, from the
 * frozen 0.14 corpus run in aseryx_benchmarks.
 */
export const METHOD = {
  version: '0.14',
  since: 'RELEASE_DATE',
  marks: { good90: 76, good: 82, dirty70: 18, dirty: 65, goodAboveDirtyPct: 92.3, pairsInOrder: 15, pairs: 15 },
};

/**
 * Appraisal 0.14's five checks; the score is 100 x their product, rounded down. zero is the share at
 * which a check reaches its full charge; limit, where a check has no such share, says how its charge grows.
 */
export const CHECKS = [
  { name: 'Structure', counts: 'Records the reader could not place, and records with broken text encoding', zero: '10% of records' },
  {
    name: 'Cell quality',
    counts: 'Values of the wrong kind for their column, impossible dates, likely typos in category columns and disguised blanks such as a -9999 placeholder, each cell counted once',
    zero: '20% of cells, or 30% of rows in the worst column. A column whose only defects are missing cells costs at most 70%',
  },
  { name: 'Completeness', counts: 'Honest blanks: empty cells, N/A and suppression codes', zero: 'every cell blank: blanks cost their share of the cells and no more' },
  {
    name: 'Duplicates',
    counts: 'Repeated rows, compared without ID columns. Copies that differ only in how a number is written, such as 1,5 and 1.5, count as copies',
    limit: 'Costs half the score at 30% of rows, and no more',
  },
  {
    name: 'Labels',
    counts: 'Rows whose features match but whose labels disagree, in the label column the owner names or the one the score picks. Naming a column never lowers the charge',
    limit: 'The first disagreeing rows cost the most; the charge then grows more slowly and stops at half the score',
  },
];
