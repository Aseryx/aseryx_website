import { Plus } from 'lucide-react';
import Section from '../common/Section.jsx';
import SectionHeader from '../common/SectionHeader.jsx';
import StatusChip from '../common/StatusChip.jsx';
import { EVERY_DATASET, KINDS } from '../../data/prepareData.js';

const GROUPS = [
  ['formats', 'Formats'],
  ['structure', 'How to lay it out'],
  ['fixFirst', 'Before you list'],
];

/**
 * One kind of data as a native disclosure, so every line is in the
 * prerendered page and opens without JavaScript. Tables start open.
 */
const KindGuide = ({ kind }) => (
  <details
    id={`prepare-${kind.id}`}
    open={kind.id === 'tables'}
    className="group scroll-mt-28 border-b border-border [&_summary::-webkit-details-marker]:hidden"
  >
    <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-lg py-5">
      <span className="flex flex-wrap items-center gap-3">
        <span className="text-heading-lg text-ink">{kind.title}</span>
        <StatusChip tone={kind.scored ? 'pass' : 'watch'}>{kind.status}</StatusChip>
      </span>
      <Plus
        className="h-5 w-5 shrink-0 text-ink-secondary transition-transform duration-150 group-hover:text-ink group-open:rotate-45"
        aria-hidden="true"
      />
    </summary>
    <div className="grid gap-8 pb-8 md:grid-cols-3">
      {GROUPS.map(([key, heading]) => (
        <div key={key}>
          <h4 className="text-meta text-ink-muted">{heading}</h4>
          <ul className="mt-3 space-y-2.5 text-body text-ink-secondary [text-wrap:pretty]">
            {kind[key].map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </details>
);

/**
 * How to get a dataset ready to list: the groundwork every dataset needs,
 * then each kind of data, with formats, layout and what to fix first.
 * Linkable at /appraisal#prepare, and each kind at #prepare-<id>.
 */
const PrepareDataGuide = () => (
  <Section id="prepare" spacing="none" className="scroll-mt-20 pb-16 md:pb-24" aria-labelledby="prepare-title">
    <div className="border-t border-border pt-12 md:pt-16">
      <SectionHeader
        id="prepare-title"
        title="How to prepare your data"
        lede="What you can do now to get a dataset ready to list. Tables, and text kept as records in CSV, JSON or JSONL, can get a readiness score today; document files and every other kind list with a profile you approve."
        className="!mb-10 md:!mb-12"
      />

      <h3 className="text-heading-lg text-ink">For every dataset</h3>
      <ul className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {EVERY_DATASET.map((item) => (
          <li key={item.title} className="border-t border-border-light pt-4">
            <p className="text-body-lg font-medium text-ink">{item.title}</p>
            <p className="mt-2 text-body text-ink-secondary [text-wrap:pretty]">{item.body}</p>
          </li>
        ))}
      </ul>

      <h3 className="mt-12 text-heading-lg text-ink">By kind of data</h3>
      <div className="mt-2 border-t border-border">
        {KINDS.map((kind) => (
          <KindGuide key={kind.id} kind={kind} />
        ))}
      </div>
    </div>
  </Section>
);

export default PrepareDataGuide;
