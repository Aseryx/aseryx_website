# Aseryx Website

The public website at [aseryx.xyz](https://aseryx.xyz): React, Vite and Tailwind CSS, prerendered at build time and deployed to Cloudflare Pages.

## Setup

- Node.js 22 (`.node-version`) and npm

```bash
npm install
npm run dev
```

The site runs at `http://localhost:3000` (set in `vite.config.js`).

## Usage

| Command | Does |
|---|---|
| `npm run dev` | Development server at `http://localhost:3000` |
| `npm run build` | Production build, then prerenders every route into `dist/` |
| `npm run preview` | Serves the production build |
| `npm run deploy` | Builds and deploys `dist/` to Cloudflare Pages |

## Checks

| Command | Does |
|---|---|
| `npm run lint` | ESLint |
| `npm run knip` | Unused files, exports and dependencies (`knip.json`) |

## Deployment

Cloudflare Pages, project `aseryx-website` (`wrangler.jsonc`). Build command `npm run build`, output directory `dist`. The domain is `aseryx.xyz`.

## Project layout

| Path | Contents |
|---|---|
| `src/pages/` | One component per route |
| `src/components/` | Components, grouped by page or role |
| `src/data/` | Page data, including generated benchmark data; blog metadata and posts in `data/blog/` |
| `src/config/` | Page metadata, routes, forms and calls to action |
| `src/content/` | Home page copy and the legal pages |
| `src/pageRoutes.js`, `src/AppRoutes.jsx` | The route table |
| `src/entry-server.jsx` | Server rendering entry, used by `scripts/prerender.mjs` |
| `public/` | Static files, including `robots.txt`, `llms.txt` and redirects |
| `scripts/` | Prerendering and the data generators |
| `docs/messaging/` | Copy and messaging drafts |

## Adding content

- **Blog post:** metadata in `src/data/blog/index.js`, text in `src/data/blog/content/{slug}.js`, images in `public/images/blog/{slug}/`.
- **Page:** a component in `src/pages/`, its route in `src/pageRoutes.js`, its metadata in `src/config/pageMeta.js`.

## Generated data

Each script reads a sibling checkout (another path can be given as an argument or in `ASERYX_BENCHMARKS` or `ASERYX_RESEARCH`) and writes nothing when its counts or values differ from the source.

| Command | Writes | From |
|---|---|---|
| `npm run board:versions` | `src/data/boardVersions.js` | `aseryx_benchmarks` |
| `npm run board:predictive-signal` | `src/data/boardPredictiveSignal.js` | `aseryx_benchmarks` |
| `node scripts/build-clean-pairs.mjs` | `src/data/cleanPairs.js` | `aseryx_benchmarks` |
| `node scripts/build-signal-ranks.mjs` | `src/data/signalRanks.js` | `aseryx_benchmarks` |
| `node scripts/build-heldout-files.mjs` | `src/data/heldoutFiles.js` | `aseryx_research` |

## License

MIT