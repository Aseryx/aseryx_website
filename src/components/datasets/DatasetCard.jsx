import Card from '../common/Card.jsx';
import CtaButton from '../common/CtaButton.jsx';
import StretchedLink from '../common/StretchedLink.jsx';
import CertificateChip from './CertificateChip.jsx';
import DatasetArt from './DatasetArt.jsx';
import OwnerLogo from './OwnerLogo.jsx';
import PendingDot from './PendingDot.jsx';
import TagList from './TagList.jsx';
import { OWNER_PENDING } from '../../data/datasets.js';
import { buyerAccessFor } from '../../config/tally.js';
import { keepHyphenated } from '../../utils/keepHyphenated.jsx';

/**
 * Catalog teaser, after the owner-approved profile drafts: media on the
 * card's top edge (a pattern of what the dataset holds) with the modality
 * and, for tables, the assessment status on it, its caption below, then subject and version, title,
 * the owner with their logo where their card has one, a two-line summary,
 * three stats and tags, and at the foot, below a divider, a black Register
 * interest button lifted above the stretched link; interest={false} leaves it
 * out (the home page's cards). The rest of the card is one link
 * (stretched from the title) so it reads as a single stop for keyboard and
 * screen-reader users.
 */
const DatasetCard = ({ dataset, interest = true }) => {
  const { slug, title, owner, ownerLogo, modality, subject, version, summary, media, art, profile, stats, tags } = dataset;
  // A text dataset's real question, once its owner has approved the profile
  const caption = media ?? (profile?.sampleEntry && `“${profile.sampleEntry.quote}”`);

  return (
    <Card as="article" className="group relative flex w-full flex-col overflow-hidden transition-colors duration-150 hover:border-border-hover">
      {/* The pattern starts below the labels, so they never cover it, however narrow the card */}
      <div className="relative aspect-video border-b border-border-light bg-secondary">
        <span className="absolute left-4 top-4 rounded-md border border-border-light bg-card px-2 py-1 text-meta text-ink">
          {modality}
        </span>
        <CertificateChip dataset={dataset} className="absolute right-4 top-4" />
        <DatasetArt kind={art} className="absolute inset-x-8 bottom-7 top-14" />
      </div>
      <p className="truncate border-b border-border-light px-6 py-3 text-body-sm text-ink-muted">{caption}</p>

      <div className="flex flex-1 flex-col p-6">
        <p className="flex justify-between gap-3 text-meta text-ink-muted">
          <span>{subject}</span>
          <span>{version}</span>
        </p>
        <h3 className="mt-2 text-heading-lg text-ink">
          <StretchedLink to={`/datasets/${slug}`} className="after:rounded-2xl">
            {keepHyphenated(title)}
          </StretchedLink>
        </h3>
        {owner !== OWNER_PENDING && (
          <p className="mt-2 flex items-center gap-2 text-body-sm text-ink-secondary">
            {ownerLogo && <OwnerLogo logo={ownerLogo} className="h-5" />}
            <span>{owner}</span>
          </p>
        )}
        <p className="mt-2 text-body text-ink-secondary line-clamp-2">{summary}</p>

        <dl className="mt-5 grid grid-cols-3 gap-3 border-y border-border-light py-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col">
              <dt className="mt-1 text-body-sm text-ink-muted">{stat.label}</dt>
              {/* A long value ("195 h 48 min") steps down a size so it stays on one line,
                  and a figure being confirmed keeps its dot beside it, four cards to a row too */}
              <dd
                className={`order-first whitespace-nowrap font-medium tracking-tight tabular-nums text-ink ${
                  stat.value.length > 8 ? 'text-base' : 'text-xl'
                }`}
              >
                {stat.value}
                {stat.pending && <PendingDot />}
              </dd>
            </div>
          ))}
        </dl>

        <TagList tags={tags} label="Tags" className="mt-4" />

        {/* Pinned to the card's foot below a divider, so the buttons line up across a row */}
        {interest && (
          <div className="relative z-10 mt-auto pt-6">
            <div className="border-t border-border-light pt-6">
              <CtaButton action="registerInterest" href={buyerAccessFor(slug)} variant="primary" className="w-full" />
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

export default DatasetCard;
