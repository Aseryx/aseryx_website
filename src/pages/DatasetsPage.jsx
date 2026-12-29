import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PageLayout from '../components/layout/PageLayout.jsx';
import PageHero from '../components/common/PageHero.jsx';
import Section from '../components/common/Section.jsx';
import PageClose from '../components/common/PageClose.jsx';
import CtaButton from '../components/common/CtaButton.jsx';
import FilterChip from '../components/common/FilterChip.jsx';
import CertificateMark from '../components/motion/certificate/CertificateMark.jsx';
import { CERTIFICATE } from '../components/datasets/certificate.js';
import DatasetCard from '../components/datasets/DatasetCard.jsx';
import OwnerCard from '../components/datasets/OwnerCard.jsx';
import DATASETS, { MODALITIES } from '../data/datasets.js';
import OWNERS from '../data/ownerProfiles.js';
import { usePageMeta } from '../hooks/usePageMeta.jsx';
import { PAGE_META } from '../config/pageMeta.js';

const DATASET_FILTERS = [{ value: 'All', count: DATASETS.length }].concat(
  MODALITIES.map((m) => ({ value: m, count: DATASETS.filter((d) => d.modality === m).length }))
);
const OWNER_FILTERS = [{ value: 'All', count: OWNERS.length }].concat(
  MODALITIES.map((m) => ({ value: m, count: OWNERS.filter((o) => o.modalities.includes(m)).length }))
);
const OWNER_SLUGS = new Set(OWNERS.map((o) => o.slug));

const VIEWS = [
  { id: 'datasets', label: 'Datasets', count: DATASETS.length },
  { id: 'owners', label: 'Owners', count: OWNERS.length },
];

// #owners, or the #<slug> of one owner's card, opens the owners view; anything else the datasets view.
const viewOf = (hash) => {
  const id = decodeURIComponent(hash.replace(/^#/, ''));
  return id === 'owners' || OWNER_SLUGS.has(id) ? 'owners' : 'datasets';
};

const Filters = ({ filters, active, onChange, label }) => (
  <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
    {filters.map((f) => (
      <FilterChip key={f.value} active={active === f.value} count={f.count} onClick={() => onChange(f.value)}>
        {f.value}
      </FilterChip>
    ))}
  </div>
);

const DatasetsView = () => {
  const [modality, setModality] = useState('All');
  const shown = modality === 'All' ? DATASETS : DATASETS.filter((d) => d.modality === modality);
  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Filters filters={DATASET_FILTERS} active={modality} onChange={setModality} label="Filter datasets by type" />
        <p className="text-body-sm text-ink-muted" aria-live="polite">
          {shown.length} {shown.length === 1 ? 'dataset' : 'datasets'}
        </p>
      </div>
      <ul className="grid auto-rows-fr gap-6 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((dataset) => (
          <li key={dataset.slug} className="flex">
            <DatasetCard dataset={dataset} />
          </li>
        ))}
      </ul>
      <p className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-body-sm text-ink-muted">
        <span>Every line is approved by the owner before it is shared.</span>
        <span className="inline-flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-pending" aria-hidden="true" />
          Being confirmed by the owner
        </span>
        {Object.values(CERTIFICATE).map((certificate) => (
          <CertificateMark key={certificate.label} status={certificate.status} label={certificate.label} size={16} />
        ))}
      </p>
    </>
  );
};

const OwnersView = () => {
  const [modality, setModality] = useState('All');
  const shown = modality === 'All' ? OWNERS : OWNERS.filter((o) => o.modalities.includes(modality));
  return (
    <>
      <p className="mb-6 max-w-2xl text-body text-ink-secondary">
        Every dataset on Aseryx comes from the person or company that owns it. Each owner approves every line of their profile
        before it is shared.
      </p>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Filters filters={OWNER_FILTERS} active={modality} onChange={setModality} label="Filter owners by type of data" />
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
      <p className="mt-8 text-body-sm text-ink-muted">Owners who have asked us to keep their name private are not listed.</p>
    </>
  );
};

const DatasetsPage = () => {
  usePageMeta({ ...PAGE_META['/datasets'], path: '/datasets' });
  const { hash } = useLocation();
  const navigate = useNavigate();
  const [view, setView] = useState(() => viewOf(hash));

  useEffect(() => {
    setView(viewOf(hash));
  }, [hash]);

  const choose = (id) => navigate({ hash: id === 'owners' ? '#owners' : '' }, { replace: true });

  return (
    <PageLayout>
      <PageHero
        title="Datasets with a profile you can check"
        lede="Each profile shows what the dataset holds, how it was made and whether it carries an Aseryx Dataset Assessment. Its owner approves every line."
        actions={
          <>
            <CtaButton action="requestDataset" />
            <CtaButton action="listDataset" variant="standard" />
          </>
        }
      />

      <Section spacing="none" className="pb-16 md:pb-24" aria-label={view === 'owners' ? 'Owners' : 'Catalog'}>
        <div className="mb-6 flex border-t border-border pt-6" role="tablist" aria-label="Show">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              id={`tab-${v.id}`}
              type="button"
              role="tab"
              aria-selected={view === v.id}
              aria-controls={`panel-${v.id}`}
              onClick={() => choose(v.id)}
              className={`mr-6 border-b-2 pb-2 text-body font-medium transition-colors ${
                view === v.id ? 'border-ink text-ink' : 'border-transparent text-ink-secondary hover:text-ink'
              }`}
            >
              {v.label} <span className="text-ink-muted">{v.count}</span>
            </button>
          ))}
        </div>
        <div id={`panel-${view}`} role="tabpanel" aria-labelledby={`tab-${view}`}>
          {view === 'owners' ? <OwnersView /> : <DatasetsView />}
        </div>
      </Section>

      {view === 'owners' ? (
        <PageClose
          id="list"
          title="Own data AI companies could use?"
          lede="Preview your readiness in minutes, then tell us about your dataset."
          actions={
            <>
              <CtaButton action="listDataset" />
              <CtaButton action="previewScore" variant="standard" />
            </>
          }
        />
      ) : (
        <PageClose
          id="request"
          title="Not finding the dataset you need?"
          lede="Book a call and tell us what you’re training and the coverage you need."
          actions={
            <>
              <CtaButton action="requestDataset" />
              <CtaButton action="seeLicensing" variant="standard" />
            </>
          }
        />
      )}
    </PageLayout>
  );
};

export default DatasetsPage;
