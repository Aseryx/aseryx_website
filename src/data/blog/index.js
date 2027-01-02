const BLOG_POSTS = [
  {
    // Blog 1, the Halo research write-up. Text, figures and fields from the
    // Media room's final page (claude.ai artifact Jj7QwKWnRoajf6pqWBDTgq).
    slug: 'bad-training-data-model-gain',
    title: "Training on 30% wrong answers wiped out our model's 13-point gain",
    seoTitle: 'Bad training data wiped out a 13-point model gain',
    // Search results and link previews get this; the blog list shows the excerpt
    seoDescription:
      'We fine-tuned Qwen3.5-9B on clinical scores, then retrained it on data with 30% wrong answers. It fell from 61.8% to 43.6%, erasing the gain from training.',
    excerpt:
      'We trained a model on data with 30% wrong answers. It lost its whole gain, and a reading taken before training had ranked that data last.',
    date: '2026-12-15',
    category: 'Data Quality',
    // Leads /blog (Tala, Dec 15 2026). No cover image: posts here are text only.
    featured: true,
    // Red's page gave 11 min for 2,576 words; 10 at that pace without the FAQ
    readTime: '10 min read',
    // Link preview only, never shown on the page. Design 2 "Number led" from the
    // X article cover options (claude.ai artifact H4tiHatv8zCfx2AfVDKQAH), its
    // 1600x900 image scaled and centre-cropped to the site card's 1200x630.
    // A new file name for any change: public/_headers caches images for a year.
    shareImage: {
      src: '/images/blog/bad-training-data-model-gain/share-number-led-1200x630.png',
      width: 1200,
      height: 630,
      alt: 'Large figures read 61.8% then a coral arrow then 43.6%. Below, the line: Same model. Same method. 30% of the answers wrong.',
    },
  },
  {
    slug: 'whos-really-making-money-off-your-data',
    title: 'Brokers take a cut when owners cannot finish',
    excerpt:
      'Licenses stall on what gets shared, where bytes sit, payment, and term. Brokers fill that gap, for a fee.',
    date: '2026-04-24',
    category: 'Data Economics',
    featured: false,
    // Stays on /blog but not on Home (Notion > Aseryx Messaging, rollout list)
    hideOnHome: true,
    readTime: '14 min read',
  },
  {
    slug: 'the-training-data-dead-end',
    title: 'The Training Data Dead End.',
    excerpt:
      'He needed a rights-clear feed. Public dumps were wrong. Brokers were expensive. Cold start is a counterparty problem, not a scoreboard problem.',
    date: '2026-04-16',
    category: 'AI Strategy',
    featured: false,
    readTime: '12 min read',
  },
  {
    slug: 'six-breaches-one-week-ai-stack-failing',
    title: 'Six Breaches in One Week: Why the Modern AI Stack Keeps Failing',
    // The page title search results show, kept under 60 characters
    seoTitle: 'Six Breaches in One Week',
    excerpt: 'The last week of March 2026 was a masterclass in how the modern AI stack fails.',
    date: '2026-04-02',
    category: 'AI Security',
    featured: false,
    readTime: '12 min read',
  },
  {
    slug: 'benchmarks-tell-you-what-to-measure',
    title: 'Benchmarks Tell You What to Measure. But Who Verifies the Data Actually Meets the Benchmark?',
    seoTitle: 'Benchmarks Tell You What to Measure',
    excerpt: 'Standards name what to check. A license still needs proof of origin, rights, scope, and fitness.',
    date: '2026-04-01',
    category: 'Data Licensing',
    featured: false,
    readTime: '10 min read',
  },
];
export default BLOG_POSTS;

export const findPost = (slug) => BLOG_POSTS.find((p) => p.slug === slug);

/** Slug of the blog post at `pathname`, or null for any other URL. */
export function blogSlugFromPath(pathname) {
  const match = pathname.match(/^\/blog\/([^/]+)\/?$/);
  return match ? match[1] : null;
}
