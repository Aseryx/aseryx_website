import Section from '../../components/common/Section.jsx';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import { ResultsLog, RESULTS_LOG } from './methodData.jsx';
import { More } from './parts.jsx';

const Changelog = () => (
      <Section spacing="none" id="changelog" className="pb-16 md:pb-24" aria-labelledby="changelog-title">
        <SectionHeader id="changelog-title" title="Results by date" />
        <ResultsLog entries={RESULTS_LOG.slice(0, 2)} />
        <More label={`Earlier results (${RESULTS_LOG.length - 2})`}>
          <ResultsLog entries={RESULTS_LOG.slice(2)} />
        </More>
      </Section>
);

export default Changelog;
