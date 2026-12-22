import { usePageMeta } from '../hooks/usePageMeta.jsx';
import { PAGE_META } from '../config/pageMeta.js';
import { useEffect } from 'react';
import PageLayout from '../components/layout/PageLayout.jsx';
import Hero from './benchmarks/Hero.jsx';
import Layer1 from './benchmarks/Layer1.jsx';
import Layer2 from './benchmarks/Layer2.jsx';
import Shortfalls from './benchmarks/Shortfalls.jsx';
import AllResults from './benchmarks/AllResults.jsx';
import LookupSection from './benchmarks/LookupSection.jsx';
import Method from './benchmarks/Method.jsx';
import HowWeTest from './benchmarks/HowWeTest.jsx';
import Changelog from './benchmarks/Changelog.jsx';
import Closing from './benchmarks/Closing.jsx';

/**
 * Benchmarks: how we test the appraisal. The page opens with the hero, then one band per layer.
 * Layer 1, readiness (the proven score): the board under every version, the rank chart, known good against known dirty,
 * readiness against size, the cleaning pairs, the attack cases and readiness on new files. Layer 2, predictive signal:
 * pairs of clean training sets, accuracy under wrong labels, choosing training rows, and the flag for one column that
 * predicts the label. Then where each layer falls short, every other result behind one expander, a lookup of every dataset
 * on the Dataset Readiness Board, how the score works, how each test is run, the dated results and what comes next. The
 * chart components live in src/components/benchmarks/. The market benchmark waits at /benchmarks/market-mock (dev only)
 * for a fair sample.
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
      <Layer1 />
      <Layer2 />
      <Shortfalls />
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
