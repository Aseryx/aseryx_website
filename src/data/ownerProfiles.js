/**
 * The owners behind the datasets, grouped from the dataset cards: one entry
 * per owner name, in the order their first dataset appears. An owner whose
 * name is withheld is left out, as on the cards. Nothing here is written
 * twice: the name, the logo and the datasets all come from the cards.
 */
import DATASETS from './datasets.js';
import { OWNER_PENDING } from './owners.js';

const slugOf = (name) =>
  name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const byName = new Map();
for (const dataset of DATASETS) {
  if (dataset.owner === OWNER_PENDING) continue;
  const owner = byName.get(dataset.owner) ?? {
    slug: slugOf(dataset.owner),
    name: dataset.owner,
    logo: dataset.ownerLogo,
    datasets: [],
  };
  owner.logo ??= dataset.ownerLogo;
  owner.datasets.push(dataset);
  byName.set(dataset.owner, owner);
}

const OWNERS = [...byName.values()].map((owner) => ({
  ...owner,
  modalities: [...new Set(owner.datasets.map((d) => d.modality))],
}));

export default OWNERS;
