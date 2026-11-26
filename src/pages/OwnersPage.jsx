import { useState } from 'react';
import PageLayout from '../components/layout/PageLayout.jsx';
import PageHero from '../components/common/PageHero.jsx';
import Section from '../components/common/Section.jsx';
import PageClose from '../components/common/PageClose.jsx';
import CtaButton from '../components/common/CtaButton.jsx';
import FilterChip from '../components/common/FilterChip.jsx';
import OwnerCard from '../components/datasets/OwnerCard.jsx';
import OWNERS from '../data/ownerProfiles.js';
import { MODALITIES } from '../data/datasets.js';
import { usePageMeta } from '../hooks/usePageMeta.jsx';
import { PAGE_META } from '../config/pageMeta.js';

const FILTERS = [{ value: 'All', count: OWNERS.length }].concat(
  MODALITIES.map((m) => ({ value: m, count: OWNERS.filter((o) => o.modalities.includes(m)).length }))
);

const OwnersPage = () => {
  usePageMeta({ ...PAGE_META['/owners'], path: '/owners' });
  const [modality, setModality] = useState('All');

  const shown = modality === 'All' ? OWNERS : OWNERS.filter((o) => o.modalities.includes(modality));

  return (
    <PageLayout>
      <PageHero
        title="The owners behind the datasets"
        lede="Every dataset on Aseryx comes from the person or company that owns it. Each owner approves every line of their profile before it is shared."
        actions={
          <>
            <CtaButton action="exploreDatasets" />
            <CtaButton action="listDataset" variant="standard" />
          </>
        }
      />

      <Section spacing="none" className="pb-16 md:pb-24" aria-label="Owners">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by type of data">
            {FILTERS.map((f) => (
              <FilterChip
                key={f.value}
                active={modality === f.value}
                count={f.count}
                onClick={() => setModality(f.value)}
              >
                {f.value}
              </FilterChip>
            ))}
          </div>
          <p className="text-body-sm text-ink-muted" aria-live="polite">
            {shown.length} {shown.length === 1 ? 'owner' : 'owners'}
          </p>
        </div>

        <ul className="grid auto-rows-fr gap-6 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((owner) => (
            <li key={owner.slug} className="flex">
              <OwnerCard owner={owner} />
            </li>
          ))}
        </ul>

        <p className="mt-8 text-body-sm text-ink-muted">
          Owners who have asked us to keep their name private are not listed.
        </p>
      </Section>

      <PageClose
        id="list"
        title="Own data AI companies could use?"
        lede="Preview your quality score in minutes, then tell us about your dataset."
        actions={
          <>
            <CtaButton action="listDataset" />
            <CtaButton action="previewScore" variant="standard" />
          </>
        }
      />
    </PageLayout>
  );
};

export default OwnersPage;
