import { BAND_COLOR } from './bandColor.js';

/** One square per attack case: filled when the version holds it, an outline when it misses. Counts only, in no order. */
const Squares = ({ held, of, label }) => (
  <div>
    <p className="text-body-sm text-ink-secondary">
      <span className="text-heading-lg font-semibold tabular-nums text-ink">
        {held} of {of}
      </span>{' '}
      {label}
    </p>
    <ul className="mt-3 flex flex-wrap gap-1" aria-hidden="true">
      {Array.from({ length: of }, (_, i) => (
        <li
          key={i}
          className={`h-3.5 w-3.5 rounded-[3px] ${i < held ? BAND_COLOR.ready.bg : `border-[1.75px] ${BAND_COLOR.serious.border}`}`}
        />
      ))}
    </ul>
  </div>
);

/**
 * The version live now on its own attack suite, case by case, and the earlier versions on the suite they ran: a column
 * per version, its height the cases judged and its fill the cases held.
 */
const AttackGrid = ({ property, propertyOf, design, designOf, earlier }) => {
  const top = Math.max(...earlier.map((e) => e.judged));
  return (
    <div className="grid gap-8 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="space-y-6">
        <Squares held={property} of={propertyOf} label="property cases held: each must hold for a version to ship" />
        <Squares held={design} of={designOf} label="design cases found: the score charges what it should" />
      </div>
      <figure>
        <figcaption className="text-body-sm text-ink-secondary">Earlier versions: cases held, filled, of those judged</figcaption>
        <ol className="mt-3 flex h-36 items-end gap-2" aria-label="Cases held of cases judged, by version">
          {earlier.map((e) => (
            <li key={e.version} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className="text-[11px] tabular-nums text-ink-secondary">{e.passed}</span>
              <span className="relative w-full max-w-7 rounded-t-sm border border-border-light bg-secondary" style={{ height: `${(e.judged / top) * 100}%` }}>
                <span className={`absolute inset-x-0 bottom-0 rounded-t-sm ${BAND_COLOR.ready.bg}`} style={{ height: `${(e.passed / e.judged) * 100}%` }} />
              </span>
              <span className="text-[11px] tabular-nums text-ink-muted">{e.version}</span>
              <span className="sr-only">
                {e.passed} of {e.judged}
              </span>
            </li>
          ))}
        </ol>
      </figure>
    </div>
  );
};

export default AttackGrid;
