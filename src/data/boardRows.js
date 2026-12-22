import BOARD_ROWS from './readinessBoard.js';
import { BOARD_TOO_FEW_ROWS, BOARD_SCORE_AT_LABEL } from './boardPredictiveSignal.js';

/**
 * The board's datasets as the site shows them: one with too few rows has no readiness score, and one
 * whose publisher's label changes its score has the score at that label.
 */
export const ROWS = BOARD_ROWS.map((r) => {
  if (BOARD_TOO_FEW_ROWS.has(r.key)) return { ...r, score: null };
  return r.key in BOARD_SCORE_AT_LABEL ? { ...r, score: BOARD_SCORE_AT_LABEL[r.key] } : r;
});
