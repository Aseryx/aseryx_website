import Section from '../../components/common/Section.jsx';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import { CHECKS, METHOD } from '../../data/benchmarks.js';
import { More } from './parts.jsx';
import { SIGNAL_FACTS, SIGNAL_STEPS } from './layers.js';
import { NEW_TAB } from '../../utils/links.js';

const USABLE_INFORMATION = 'https://proceedings.mlr.press/v162/ethayarajh22a.html';

const CARD = 'rounded-xl border border-border bg-card p-4';

/** How both readings are worked out, the one place the page explains them. */
const Method = () => (
  <Section spacing="none" id="method" className="border-t border-border py-12 md:py-16" aria-labelledby="method-title">
    <SectionHeader id="method-title" title="How readiness and predictive signal work" />

    <h3 className="text-heading-lg text-ink">Readiness</h3>
    <p className="mt-2 max-w-3xl text-body text-ink-secondary">
      100 times the product of {CHECKS.length} checks, rounded down, so one bad part pulls the whole figure down. Proven for every assessment; anyone can
      check the proof. {METHOD.version}, live since {METHOD.since}.
    </p>
    <p className="mt-2 max-w-3xl text-body-sm text-ink-muted">Readiness on this page is read from every row of each file, unless a chart says otherwise.</p>
    <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {CHECKS.map((c) => (
        <li key={c.name} className={CARD}>
          <p className="text-body-lg font-semibold text-ink">{c.name}</p>
          <p className="mt-1 text-body text-ink-secondary">{c.asks}</p>
          <More label="What it counts" className="mt-3">
            <p>{c.counts}</p>
            <p className="mt-2 text-ink-muted">{c.zero ? `Zero at ${c.zero}` : c.limit}</p>
          </More>
        </li>
      ))}
    </ol>

    <div id="method-predictive-signal" className="mt-12">
      <h3 className="text-heading-lg text-ink">Predictive signal</h3>
      <p className="mt-2 max-w-3xl text-body text-ink-secondary">
        What a model can learn about the answer column. A model is trained and tested on a sample of at most 20,000 rows.
      </p>
      <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SIGNAL_STEPS.map(([name, text]) => (
          <li key={name} className={CARD}>
            <p className="text-body-lg font-semibold text-ink">{name}</p>
            <p className="mt-1 text-body text-ink-secondary">{text}</p>
          </li>
        ))}
      </ol>
      <dl className="mt-5 divide-y divide-border-light border-y border-border-light">
        {SIGNAL_FACTS.map(([term, text]) => (
          <div key={term} className="grid gap-x-4 gap-y-1 py-3 sm:grid-cols-[8rem_1fr]">
            <dt className="text-body-sm text-ink-muted">{term}</dt>
            <dd className="text-body-sm text-ink">{text}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 max-w-3xl text-body-sm text-ink-muted">
        The predictive signal builds on the idea of usable information (
        <a className="underline underline-offset-2 hover:text-ink" href={USABLE_INFORMATION} {...NEW_TAB}>
          Ethayarajh, Choi and Swayamdipta, 2022
        </a>
        ). Our measure is calculated differently.
      </p>
    </div>
  </Section>
);

export default Method;
