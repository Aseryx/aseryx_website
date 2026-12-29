/** Score ranges, highest first. The site names a range by its scores, not by a verdict on the data. */
export const BANDS = [
  { id: 'ready', label: '90 and up', min: 90 },
  { id: 'usable', label: '70 to 89', min: 70 },
  { id: 'cleaning', label: '50 to 69', min: 50 },
  { id: 'serious', label: 'Under 50', min: 0 },
];

export const bandOf = (score) => (score == null ? null : BANDS.find((b) => score >= b.min));

/** A version's stage, the same words on every chart: live now, shipped (in the product before), or development. */
export const versionStage = (v) => (v.status === 'live now' ? 'live now' : v.shipped ? 'shipped' : 'development');

/**
 * The formula the method section describes: its public version, the day it entered the product
 * and its calibration on the 439-file corpus, from the
 * frozen 0.14 corpus run in aseryx_benchmarks.
 */
export const METHOD = {
  version: '0.14',
  since: 'Dec 10, 2026',
  marks: { good90: 76, good: 82, dirty70: 18, dirty: 65, goodAboveDirtyPct: 92.3, pairsInOrder: 15, pairs: 15 },
};

/**
 * Appraisal 0.14's five checks; the score is 100 x their product, rounded down. asks is the check in
 * one question. zero is the share at
 * which a check reaches its full charge; limit, where a check has no such share, says how its charge grows.
 */
export const CHECKS = [
  {
    name: 'Structure',
    asks: 'Can every record be read?',
    counts: 'Records the reader could not place, and records with broken text encoding',
    zero: '10% of records',
  },
  {
    name: 'Cell quality',
    asks: 'Are values the right kind, with no impossible dates or disguised blanks?',
    counts: 'Values of the wrong kind for their column, impossible dates, likely typos in category columns and disguised blanks such as a -9999 placeholder, each cell counted once',
    zero: '20% of cells, or 30% of rows in the worst column. A column whose only defects are missing cells costs at most 70%',
  },
  {
    name: 'Completeness',
    asks: 'How many cells are empty?',
    counts: 'Honest blanks: empty cells, N/A and suppression codes',
    zero: 'every cell blank: blanks cost their share of the cells and no more',
  },
  {
    name: 'Duplicates',
    asks: 'How many rows are repeated?',
    counts: 'Repeated rows, compared without ID columns. Copies that differ only in how a number is written, such as 1,5 and 1.5, count as copies',
    limit: 'Costs half the score at 30% of rows, and no more',
  },
  {
    name: 'Labels',
    asks: 'Do matching rows have the same answer?',
    counts: 'Rows whose features match but whose labels disagree, in the answer column the owner names or the one the score picks. Naming a column never lowers the charge',
    limit: 'The first disagreeing rows cost the most; the charge then grows more slowly',
  },
];
