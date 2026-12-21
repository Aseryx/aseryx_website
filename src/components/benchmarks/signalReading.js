import { BOARD_PREDICTIVE_SIGNAL } from '../../data/boardPredictiveSignal.js';

/** A predictive signal as the app shows it: 0 to 100 from the AUC in millionths, 0 at chance, half rounded up. */
export const signalPoints = (ppm) => Math.round(Math.max(0, 2 * ppm - 1_000_000) / 10_000);

/** A board dataset's predictive signal at the registered sample key. Null for a dataset with no declared label. */
export const signalReading = (key) => {
  const signal = BOARD_PREDICTIVE_SIGNAL[key];
  return signal ? signalPoints(signal[0]) : null;
};
