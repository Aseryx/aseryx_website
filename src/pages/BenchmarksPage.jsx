import { usePageMeta } from '../hooks/usePageMeta.jsx';
import { PAGE_META } from '../config/pageMeta.js';
import { useEffect } from 'react';
import PageLayout from '../components/layout/PageLayout.jsx';
import Hero from './benchmarks/Hero.jsx';
import ReadingsSummary from './benchmarks/ReadingsSummary.jsx';
import TwoReadings from './benchmarks/TwoReadings.jsx';
import TrainingData from './benchmarks/TrainingData.jsx';
import Layer1 from './benchmarks/Layer1.jsx';
import Layer2 from './benchmarks/Layer2.jsx';
import LookupSection from './benchmarks/LookupSection.jsx';
import Method from './benchmarks/Method.jsx';
import HowWeTest from './benchmarks/HowWeTest.jsx';
import Changelog from './benchmarks/Changelog.jsx';
import Closing from './benchmarks/Closing.jsx';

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
      <Hero />
      <ReadingsSummary />
      <TwoReadings />
      <TrainingData />
      <Layer1 />
      <Layer2 />
      <LookupSection />
      <Method />
      <HowWeTest />
      <Changelog />
      <Closing />
    </PageLayout>
  );
};

export default BenchmarksPage;
