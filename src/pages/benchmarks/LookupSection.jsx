import Section from '../../components/common/Section.jsx';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import BOARD_ROWS from '../../data/readinessBoard.js';
import { SIGNAL_MEASURED } from './boardData.js';
import { Lookup } from './Lookup.jsx';

const LookupSection = () => (
      <Section spacing="none" id="lookup" className="pb-16 md:pb-24" aria-labelledby="lookup-title">
        <SectionHeader
          id="lookup-title"
          title="Look up a dataset"
          lede={`${BOARD_ROWS.length} datasets, each with its readiness and a link to its source. The ${SIGNAL_MEASURED} that declare a label column also show their predictive signal.`}
        />
        <Lookup />
      </Section>
);

export default LookupSection;
