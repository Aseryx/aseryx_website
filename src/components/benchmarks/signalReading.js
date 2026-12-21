import { BOARD_PREDICTIVE_SIGNAL } from '../../data/boardPredictiveSignal.js';

/** The words a predictive signal band is shown in, as the app's certificate shows them. */
const SIGNAL_BAND_LABEL = { strong: 'Strong', moderate: 'Moderate', weak: 'Weak' };

/**
 * A board dataset's predictive signal at the registered sample key: its band, the band in words, its AUC to three
 * decimals and the number of bands it falls in over ten sample keys. Null for a dataset with no declared label.
 */
export const signalReading = (key) => {
  const signal = BOARD_PREDICTIVE_SIGNAL[key];
  if (!signal) return null;
  const [ppm, band, bands] = signal;
  return { band, words: SIGNAL_BAND_LABEL[band], auc: (ppm / 1e6).toFixed(3), bands };
};
