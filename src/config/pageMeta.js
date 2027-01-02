// Imports no data: every page uses this file, so anything it imported would
// ride in the bundle every visitor downloads. The prerender matches routes to
// posts and datasets itself (resolvePageMeta in scripts/prerender.mjs).

/** The site's origin, for canonical URLs, social tags and the sitemap. */
export const SITE_URL = 'https://aseryx.xyz';

/**
 * A page's one address. Each page is written to route/index.html, which the
 * host serves at the trailing-slash URL and redirects to from the bare one
 * (/privacy goes to /privacy/), so canonical links, social tags and the
 * sitemap all name the URL that answers with the page, not a redirect.
 */
export const canonicalUrl = (path) => `${SITE_URL}${path.endsWith('/') ? path : `${path}/`}`;

/**
 * The one title format: what the page offers first, in the words people
 * search, so results and open tabs stay tellable apart. Home is the exception
 * that leads with the name it is about. Titles stay under 60 characters,
 * where search results start cutting them.
 */
const titled = (name) => `${name} | Aseryx`;

/** Per-route SEO metadata used by usePageMeta and the prerender script */
export const PAGE_META = {
  '/': {
    title: 'Aseryx | Secure dataset assessment and licensing for AI',
    description:
      'Aseryx is where owners assess their data and license it to AI companies. Nothing is shared until the owner approves.',
  },
  '/datasets': {
    title: titled('AI training datasets with a profile you can check'),
    description:
      'Datasets from the people and companies who own them. Each profile is approved by its owner and says whether it carries an Aseryx Dataset Assessment.',
  },
  '/benchmarks': {
    title: titled('How we test the Aseryx Dataset Assessment'),
    description:
      'How we test the assessment on both layers: readiness on datasets labelled before scoring, signal against what models learn from damaged tables, and every version from 0.6 to 0.14 on the same files.',
  },
  '/buyers': {
    title: titled('License AI training data you can check first'),
    description:
      "For an assessed table or database, read its Aseryx Dataset Assessment, and run a threshold check if the owner allows it, before you ask for a license. Your payment is held until 7 days after the owner approves.",
  },
  '/assessment': {
    title: titled('See how ready your dataset is'),
    description: 'See how ready your dataset is, in minutes. A preview of your readiness that never sets a price.',
  },
  '/blog': {
    title: titled('Notes on proprietary data licensing'),
    description: 'Writing on licensing proprietary data: rights, provenance, quality and who gets paid.',
  },
  '/list-your-dataset': {
    title: titled('List your dataset'),
    description: 'Tell us about your data. We review every request and bring owners on in small groups.',
  },
  '/contact': {
    title: titled('Talk to the Aseryx team'),
    description: 'AI companies can book a call with the Aseryx team. Data owners can tell us about their data.',
  },
  '/privacy': {
    title: titled('Privacy Policy'),
    description: 'How Aseryx collects, uses and protects your information when you use the site, and the rights you have over it.',
  },
  '/terms': {
    title: titled('Terms of Use'),
    description: 'The terms that apply when you use the Aseryx website and its services.',
  },
  '/404': {
    title: titled('Page not found'),
    description: 'This URL is not part of the Aseryx site.',
  },
};

export function metaForBlogPost(post) {
  return {
    // A title's own full stop ("The Training Data Dead End.") reads oddly before
    // the bar. A post whose title runs past 60 characters gives a shorter seoTitle.
    title: titled((post.seoTitle ?? post.title).replace(/\.$/, '')),
    // A post may word its search snippet apart from its blog-list excerpt
    description: post.seoDescription ?? post.excerpt,
    // A post with a share image shows it in link previews; others keep the site card
    ...(post.shareImage && { image: { ...post.shareImage, url: `${SITE_URL}${post.shareImage.src}` } }),
  };
}

export function metaForDataset(dataset) {
  return {
    title: titled(dataset.title),
    description: dataset.summary,
  };
}
