import Section from '../../components/common/Section.jsx';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import { CHECKS, METHOD } from '../../data/benchmarks.js';
import { More } from './parts.jsx';
import { LABEL_SIGNAL_RULES } from './layers.js';

const Method = () => (
      <Section spacing="none" id="method" className="border-t border-border py-16 md:py-24" aria-labelledby="method-title">
        <SectionHeader
          id="method-title"
          title="How the score works"
          lede={`Readiness is 100 times the product of ${CHECKS.length} checks, rounded down. ${METHOD.version}, live since ${METHOD.since}.`}
        />
        <ol className="grid gap-x-12 md:grid-cols-2">
          {CHECKS.map((c) => (
            <li key={c.name} className="border-t border-border py-4">
              <h3 className="text-heading-lg text-ink">{c.name}</h3>
              <More label="What it counts" className="mt-2">
                <p>{c.counts}</p>
                <p className="mt-2 text-ink-muted">{c.zero ? `Zero at ${c.zero}` : c.limit}</p>
              </More>
            </li>
          ))}
        </ol>
        <div id="method-predictive-signal" className="mt-12 grid gap-x-12 gap-y-6 border-t border-border pt-8 md:mt-16 md:grid-cols-2">
          <div>
            <h3 className="text-heading-lg text-ink">Predictive signal</h3>
            <p className="mt-2 max-w-md text-body text-ink-secondary">Predictive signal measures what a model can learn from the label. It does not change readiness.</p>
          </div>
          <dl className="divide-y divide-border-light border-y border-border-light">
            {LABEL_SIGNAL_RULES.map(([term, text]) => (
              <div key={term} className="grid gap-x-4 gap-y-1 py-3 sm:grid-cols-[8rem_1fr]">
                <dt className="text-body-sm text-ink-muted">{term}</dt>
                <dd className="text-body-sm text-ink">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>
);

export default Method;
