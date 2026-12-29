import { usePageMeta } from '../hooks/usePageMeta.jsx';
import { PAGE_META } from '../config/pageMeta.js';
import { useEffect } from 'react';
import PageLayout from '../components/layout/PageLayout.jsx';
import Hero from './benchmarks/Hero.jsx';
import SignalRanks from './benchmarks/SignalRanks.jsx';
import Layer1 from './benchmarks/Layer1.jsx';
import Layer2 from './benchmarks/Layer2.jsx';
import AllResults from './benchmarks/AllResults.jsx';
import LookupSection from './benchmarks/LookupSection.jsx';
import Method from './benchmarks/Method.jsx';
import HowWeTest from './benchmarks/HowWeTest.jsx';
import Changelog from './benchmarks/Changelog.jsx';
import Closing from './benchmarks/Closing.jsx';

/**
 * Benchmarks: how we test the assessment. The page opens with the hero, then how readiness and predictive signal rank
 * datasets in each version against the models trained on them, then one band per layer.
 * Each layer opens with how it is worked out. Layer 1, readiness (the proven score): the cleaning pairs, the board under
 * every version, known good against known dirty, the attack cases and readiness on new files, then the readiness rank chart and
 * readiness against size behind an expander. Layer 2, predictive signal:
 * pairs of clean training sets, accuracy under wrong labels, choosing training rows, and the flag for one column that
 * predicts the label. Then every other result behind one expander, a lookup of every dataset on the Dataset Readiness
 * Board, how the score works, how each test is run, the dated results and what comes next. The chart components live in
 * src/components/benchmarks/. The market benchmark waits at /benchmarks/market-mock (dev only) for a fair sample.
 *
 * Ids meant to be linked from outside the page, so they stay as they are:
 * #heldout9, #intervals, #heldout8, #how-we-test, #registration, #gate,
 * #proofs, #replication, #record, #limits, #changelog, #lookup and #method.
 * A link to one inside a closed expander opens it.
 *
 * The board's own caveat holds throughout: its rules were tuned on these
 * files, so this is calibration, not proof on data the score has never seen.
 * Colour means band, known good (teal) against known dirty (coral), or a strong model (teal) against a weak one (coral)
 * (src/components/benchmarks/bandColor.js).
 */
const BenchmarksPage = () => {
  usePageMeta({ ...PAGE_META['/benchmarks'], path: '/benchmarks' });

  // A link to a result inside a closed expander, such as #heldout9, opens it and scrolls to the result
  useEffect(() => {
    const reveal = () => {
      const id = window.location.hash.slice(1);
      const target = id ? document.getElementById(id) : null;
      let opened = false;
      for (let details = target?.closest('details'); details; details = details.parentElement.closest('details')) {
        opened = opened || !details.open;
        details.open = true;
      }
      if (opened) target.scrollIntoView();
    };
    reveal();
    window.addEventListener('hashchange', reveal);
    return () => window.removeEventListener('hashchange', reveal);
  }, []);

  return (
    <PageLayout>
      <Hero />
      <SignalRanks />
      <Layer1 />
      <Layer2 />
      <AllResults />
      <LookupSection />
      <Method />
      <HowWeTest />
      <Changelog />
      <Closing />
    </PageLayout>
  );
};

export default BenchmarksPage;
