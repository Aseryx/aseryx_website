import Section from '../../components/common/Section.jsx';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import { LAYERS } from './layers.js';

const LINES = [
  `On new files readiness is not shown to tell good from dirty: ${LAYERS[0].figures[1].value} across three sets, under earlier versions. No new set has scored 0.14.`,
  'Where one training set is a slice of a table, predictive signal picked right on 6 of the 13 pairs it called.',
  'Where wrong labels sit in one slice of a number column, predictive signal ordered damaged copies as the model did on 70.5% of pairs, weaker than for other wrong labels.',
  'The test of choosing training rows for a language model covers two tables.',
];

const Shortfalls = () => (
  <Section spacing="none" className="pb-12 md:pb-16" aria-labelledby="shortfalls">
    <SectionHeader id="shortfalls" title="Where each falls short" />
    <ul className="max-w-3xl divide-y divide-border-light border-y border-border-light">
      {LINES.map((line) => (
        <li key={line} className="py-3 text-body text-ink">
          {line}
        </li>
      ))}
    </ul>
  </Section>
);

export default Shortfalls;
