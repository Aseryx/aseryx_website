import { BANDS, bandOf } from '../../data/benchmarks.js';
import { BAND_COLOR } from '../../components/benchmarks/bandColor.js';
import { ChevronDown, ArrowUpRight } from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import Section from '../../components/common/Section.jsx';
import { NEW_TAB } from '../../utils/links.js';
import { useRef, useState, useEffect } from 'react';

const bandCount = (b) => `${b.n} ${b.min === 0 ? '' : 'at '}${b.label.toLowerCase()}`;

export const bandsOf = (rows) => BANDS.map((b) => ({ ...b, n: rows.filter((r) => bandOf(r.score).id === b.id).length }));

/** Values lead, names follow; absolutely placed by its chart. */
export const Tip = ({ value, name, detail, style }) => (
  <span
    className="pointer-events-none absolute z-10 w-max max-w-[15rem] rounded-lg border border-border bg-card px-3 py-2 shadow-lift"
    style={style}
  >
    <span className="block text-body font-semibold tabular-nums text-ink">{value}</span>
    <span className="block text-body-sm text-ink-secondary">{name}</span>
    {detail && <span className="block text-body-sm text-ink-muted">{detail}</span>}
  </span>
);

/**
 * Places a tip over a point in viewBox units. It flips inward near the sides
 * and below the point near the top, since the chart's scroll box clips it.
 */
export const tipAt = (x, y, W, H) => {
  const left = (x / W) * 100;
  const top = (y / H) * 100;
  const tx = left > 75 ? '-100%' : left < 25 ? '0%' : '-50%';
  const ty = top < 35 ? '14px' : 'calc(-100% - 14px)';
  return { left: `${left}%`, top: `${top}%`, transform: `translate(${tx}, ${ty})` };
};

export const Key = ({ swatch, children }) => (
  <li className="flex items-center gap-2">
    {swatch}
    {children}
  </li>
);

export const BAND_LEGEND = BANDS.map((b) => (
  <Key key={b.id} swatch={<span className={`h-2.5 w-4 rounded-sm ${BAND_COLOR[b.id].bg}`} />}>
    {b.label}
  </Key>
));

/** A native disclosure for the detail under a figure: closed by default, it works without JavaScript and from the keyboard. */
export const More = ({ label = 'Details', className = 'mt-5 border-t border-border pt-4', children }) => (
  <details className={`group ${className} [&_summary::-webkit-details-marker]:hidden`}>
    <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 rounded text-body-sm font-medium text-ink">
      <ChevronDown className="h-4 w-4 shrink-0 text-ink-secondary transition-transform duration-150 group-open:rotate-180" aria-hidden="true" />
      {label}
    </summary>
    <div className="mt-3 animate-fade-in text-body-sm text-ink-secondary">{children}</div>
  </details>
);

export const ChartCard = ({ id, title, note, shown, legend, footer, children }) => (
  <Card as="figure" aria-labelledby={id} className="p-5 md:p-6">
    <figcaption className="flex flex-wrap items-start justify-between gap-x-8 gap-y-2">
      <span className="block max-w-4xl">
        <h3 id={id} className="text-heading-lg text-ink">
          {title}
        </h3>
        <span className="mt-1 block text-body-sm text-ink-muted">{note}</span>
      </span>
      {shown && <span className="text-body-sm tabular-nums text-ink-muted">{shown}</span>}
    </figcaption>
    {legend && <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-body-sm text-ink-secondary">{legend}</ul>}
    <div className="mt-5">{children}</div>
    {footer && <More>{typeof footer === 'string' ? <p>{footer}</p> : footer}</More>}
  </Card>
);

/** How a layer's reading is worked out, part by part. */
const Formula = ({ title, note, parts }) => (
  <div className="mt-10 border-t border-border pt-6">
    <h3 className="text-heading-lg text-ink">{title}</h3>
    <p className="mt-1 text-body text-ink-secondary">{note}</p>
    <ol className={`mt-5 grid gap-3 sm:grid-cols-2 ${parts.length === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`}>
      {parts.map(([name, text]) => (
        <li key={name} className="rounded-xl border border-border bg-card p-4">
          <p className="text-body-lg font-semibold text-ink">{name}</p>
          <p className="mt-1 text-body text-ink-secondary">{text}</p>
        </li>
      ))}
    </ol>
  </div>
);

/** A layer's opening: what it does beside its headline figures, then how it is worked out. */
export const LayerBand = ({ layer }) => (
  <Section tone="secondary" spacing="compact" aria-labelledby={layer.id}>
    <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-end">
      <div>
        <p className="text-body font-semibold tabular-nums text-ink-secondary">{layer.eyebrow}</p>
        <h2 id={layer.id} className="mt-1 text-display-lg text-ink">
          {layer.title}
        </h2>
        <p className="mt-4 max-w-xl text-lede text-ink-secondary">{layer.lede}</p>
        <dl className="mt-5 divide-y divide-border-light border-t border-border-light">
          {layer.rows.map(([term, text]) => (
            <div key={term} className="grid grid-cols-[4.5rem_1fr] gap-4 py-2.5">
              <dt className="text-body-sm text-ink-muted">{term}</dt>
              <dd className="text-body-sm text-ink">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
      <dl className={`grid grid-cols-2 gap-x-6 gap-y-6 ${layer.figures.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-4 lg:grid-cols-2'}`}>
        {layer.figures.map((f) => (
          <div key={f.note} className="border-t-2 border-border pt-2">
            <dt className="sr-only">{f.note}</dt>
            <dd className="text-[2rem] font-semibold leading-none tabular-nums text-ink">{f.value}</dd>
            <dd className="mt-2 text-body-sm text-ink-secondary">{f.note}</dd>
          </div>
        ))}
      </dl>
    </div>
    <Formula {...layer.formula} />
  </Section>
);

/** A group's datasets by score range, best first, with a 2px gap between ranges; the counts are spelled out below it. */
export const BandBar = ({ bands }) => {
  const present = bands.filter((b) => b.n > 0);
  return (
    <span className="block min-w-[14rem]">
      <span className="flex h-3 gap-0.5">
        {present.map((b) => (
          <span
            key={b.id}
            title={`${b.label}: ${b.n}`}
            className={`basis-0 rounded-sm ${BAND_COLOR[b.id].bg}`}
            style={{ flexGrow: b.n }}
          />
        ))}
      </span>
      <span className="mt-2 block text-body-sm text-ink-secondary">{present.map(bandCount).join(', ')}</span>
    </span>
  );
};

export const Head = ({ children }) => (
  <th scope="col" className="pb-3 pr-4 text-table-head font-normal uppercase text-ink-muted">
    {children}
  </th>
);

export const TextButton = ({ onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className="rounded text-body-sm font-medium text-ink underline decoration-border underline-offset-4 hover:decoration-ink"
  >
    {children}
  </button>
);

export const ScoreCell = ({ score }) => {
  // Under 100 rows the app shows "Insufficient rows" in place of a score.
  if (score == null) return <span className="text-ink-muted">Insufficient rows</span>;
  const band = bandOf(score);
  return (
    <span className="flex items-center gap-3 whitespace-nowrap">
      <span className="w-8 font-medium tabular-nums text-ink">{score}</span>
      <span className="flex items-center gap-1.5 text-ink-secondary">
        <span className={`h-2 w-2 rounded-full ${BAND_COLOR[band.id].bg}`} aria-hidden="true" />
        {band.label}
      </span>
    </span>
  );
};

/** A dataset's name, linked to its page on its source where the board has one. */
export const DatasetName = ({ row }) =>
  row.url ? (
    <a
      href={row.url}
      {...NEW_TAB}
      className="inline-flex items-center gap-1 rounded font-medium text-ink underline decoration-border underline-offset-4 hover:decoration-ink"
    >
      {row.name}
      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="sr-only"> (opens in new tab)</span>
    </a>
  ) : (
    <span className="font-medium text-ink">{row.name}</span>
  );

// A sideways-scrolling box with a hint while its content is wider than the screen. `end` starts it at the right edge,
// so the newest versions are in view first; the first column of a table inside stays pinned.
export const STICKY_FIRST = '[&_tr>*:first-child]:sticky [&_tr>*:first-child]:left-0 [&_tr>*:first-child]:z-10 [&_tr>*:first-child]:bg-card';

export const ScrollX = ({ end = false, children }) => {
  const box = useRef(null);
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const measure = () => setWide(el.scrollWidth > el.clientWidth + 1);
    measure();
    if (end) el.scrollLeft = el.scrollWidth;
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [end]);
  return (
    <>
      {wide && <p className="mb-2 text-body-sm text-ink-muted">Scroll sideways for every column.</p>}
      <div ref={box} className="overflow-x-auto">
        {children}
      </div>
    </>
  );
};
