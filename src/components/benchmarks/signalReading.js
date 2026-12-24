import { BOARD_PREDICTIVE_SIGNAL, BOARD_NUMERIC_ANSWER, BOARD_TOO_FEW_ROWS } from '../../data/boardPredictiveSignal.js';

/** A predictive signal as the app shows it: 0 to 100 from the AUC in millionths, 0 at chance, half rounded up. */
export const signalPoints = (ppm) => Math.round(Math.max(0, 2 * ppm - 1_000_000) / 10_000);

/** A board dataset's predictive signal at the registered sample key. Null where it has none. */
export const signalReading = (key) => {
  const ppm = BOARD_PREDICTIVE_SIGNAL[key];
  return ppm == null ? null : signalPoints(ppm);
};

/** Why a board dataset has no predictive signal. */
export const signalMissing = (key) => {
  if (BOARD_TOO_FEW_ROWS.has(key)) return 'Too few rows';
  return BOARD_NUMERIC_ANSWER.has(key) ? 'Not measured: the answer is a number' : 'Not measured: no label declared';
};
