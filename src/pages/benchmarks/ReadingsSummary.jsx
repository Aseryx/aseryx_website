import Section from '../../components/common/Section.jsx';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import { LAYERS } from './layers.js';

const ReadingsSummary = () => (
      <Section spacing="none" className="py-12 md:py-16" aria-labelledby="readings-summary">
        <SectionHeader id="readings-summary" title="What each reading shows" />
        <div className="grid gap-6 md:grid-cols-2">
          {LAYERS.map((layer) => (
            <Card key={layer.id} as="article" className="flex flex-col p-5 md:p-6">
              <p className="text-body font-semibold tabular-nums text-ink-secondary">{layer.eyebrow}</p>
              <h3 className="mt-1 text-heading-lg text-ink">{layer.summaryTitle}</h3>
              <p className="mt-3 text-body text-ink-secondary">{layer.lede}</p>
              <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4">
                {layer.figures.slice(0, 2).map((f) => (
                  <div key={f.note} className="border-t-2 border-border pt-2">
                    <dt className="sr-only">{f.note}</dt>
                    <dd className="text-[2rem] font-semibold leading-none tabular-nums text-ink">{f.value}</dd>
                    <dd className="mt-2 text-body-sm text-ink-secondary">{f.note}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-auto pt-6">
                <Button href={`#${layer.id}`} variant="standard">
                  {layer.jump}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </Section>
);

export default ReadingsSummary;
