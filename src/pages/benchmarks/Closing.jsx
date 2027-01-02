import Section from '../../components/common/Section.jsx';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import PageClose from '../../components/common/PageClose.jsx';
import CtaButton from '../../components/common/CtaButton.jsx';

const Closing = () => (
<>
      <Section spacing="none" className="pb-16 md:pb-24" aria-labelledby="next">
        <SectionHeader
          id="next"
          title="What comes next"
          lede="Benchmark the market: how industries and sources compare on clean, ready data. It needs a fair sample first, the same rule for every industry and source, set before any scoring, so no ranking reflects how we picked the files."
        />
      </Section>

      <PageClose
        id="close"
        title="See how ready your data is"
        lede="Preview your readiness in minutes. It never sets a price."
        actions={
          <>
            <CtaButton action="previewScore" />
            <CtaButton action="exploreDatasets" variant="standard" />
          </>
        }
      />
</>
);

export default Closing;
