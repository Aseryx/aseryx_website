/** Score bands, highest first. */
export const BANDS = [
  { id: 'ready', label: 'Ready', min: 90 },
  { id: 'usable', label: 'Usable', min: 70 },
  { id: 'cleaning', label: 'Needs cleaning', min: 50 },
  { id: 'serious', label: 'Serious', min: 0 },
];

export const bandOf = (score) => (score == null ? null : BANDS.find((b) => score >= b.min));

/**
 * Appraisal 0.13's five checks; the score is 100 x their product, rounded down. zero is the share at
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
  { name: 'Duplicates', counts: 'Repeated rows, compared without ID columns', limit: 'Costs half the score at 30% of rows, and no more' },
  { name: 'Labels', counts: 'Rows whose features match but whose labels disagree', limit: 'Costs half the score at 10% of rows, and no more' },
];
