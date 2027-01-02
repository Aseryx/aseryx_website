import Section from '../../components/common/Section.jsx';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import { NEW_TAB } from '../../utils/links.js';
import { ArrowUpRight } from 'lucide-react';
import { HOW_WE_TEST } from './methodData.jsx';
import { More } from './parts.jsx';

const HowWeTest = () => (
      <Section spacing="none" id="how-we-test" className="pb-16 md:pb-24" aria-labelledby="how-we-test-title">
        <SectionHeader
          id="how-we-test-title"
          title="How each test is run"
          lede="So you can judge how far to trust each figure."
        />
        <ul className="grid gap-x-12 md:grid-cols-2">
          {HOW_WE_TEST.map((item) => (
            <li key={item.title} id={item.id} className="border-t border-border py-4">
              <h3 className="text-heading-lg text-ink">{item.title}</h3>
              <More label="How" className="mt-2">
                <p>{item.text}</p>
                {item.links && (
                  <span className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                    {item.links.map((l) => (
                      <a
                        key={l.href}
                        href={l.href}
                        {...NEW_TAB}
                        className="inline-flex items-center gap-1 rounded text-body-sm font-medium text-ink underline decoration-border underline-offset-4 hover:decoration-ink"
                      >
                        {l.label}
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="sr-only"> (opens in new tab)</span>
                      </a>
                    ))}
                  </span>
                )}
              </More>
            </li>
          ))}
        </ul>
      </Section>
);

export default HowWeTest;
