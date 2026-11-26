import { Link } from 'react-router-dom';
import Card from '../common/Card.jsx';
import OwnerLogo from './OwnerLogo.jsx';
import CertificateChip from './CertificateChip.jsx';
import { keepHyphenated } from '../../utils/keepHyphenated.jsx';

/**
 * One owner's profile: their name and logo where their card has one, what
 * they list by type, and each listed dataset as a link to its profile with
 * whether it carries a quality certificate. The id lets /owners#<slug> open
 * at this card.
 */
const OwnerCard = ({ owner }) => {
  const { slug, name, logo, modalities, datasets } = owner;
  return (
    <Card as="article" id={slug} className="flex scroll-mt-28 flex-col p-6">
      <div className="flex min-h-8 items-center">
        {logo && <OwnerLogo logo={logo} className="h-8" />}
      </div>
      <h3 className="mt-4 text-heading-lg text-ink">{name}</h3>
      <p className="mt-2 text-body-sm text-ink-muted">
        {datasets.length} {datasets.length === 1 ? 'dataset' : 'datasets'}
        {' · '}
        {modalities.join(', ')}
      </p>
      <ul className="mt-5 divide-y divide-border-light border-t border-border-light">
        {datasets.map((dataset) => (
          <li key={dataset.slug} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
            <Link
              to={`/datasets/${dataset.slug}`}
              className="min-w-0 text-body text-ink underline-offset-4 decoration-1 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-sm"
            >
              {keepHyphenated(dataset.title)}
            </Link>
            <span className="flex items-center gap-2 text-meta text-ink-muted">
              {dataset.modality}
              <CertificateChip dataset={dataset} />
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
};

export default OwnerCard;
