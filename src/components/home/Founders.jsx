import { ArrowUpRight } from 'lucide-react';

const initialsOf = (name) =>
  name
    .split(/[\s-]+/)
    .map((part) => part[0])
    .join('');

const Portrait = ({ name, photo }) =>
  photo ? (
    <img src={photo} alt={name} width="80" height="80" loading="lazy" className="h-20 w-20 shrink-0 rounded-full object-cover" />
  ) : (
    <span
      aria-hidden="true"
      className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-secondary text-heading font-semibold text-ink-secondary"
    >
      {initialsOf(name)}
    </span>
  );

/**
 * One card for each founder, side by side from md. A person without a photo shows their initials, and one without a
 * LinkedIn address has no link.
 *
 *   <Founders people={[{ name, role, line, photo, linkedin }]} />
 */
const Founders = ({ people }) => (
  <ul className="grid gap-6 md:grid-cols-2">
    {people.map(({ name, role, line, photo, linkedin }) => (
      <li key={name} className="flex items-start gap-5 rounded-xl border border-border bg-card p-6">
        <Portrait name={name} photo={photo} />
        <div className="min-w-0">
          <h3 className="text-heading-lg text-ink">{name}</h3>
          <p className="mt-1 text-body-sm text-ink-muted">{role}</p>
          <p className="mt-3 text-body text-ink-secondary">{line}</p>
          {linkedin && (
            <a
              href={linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${name} on LinkedIn`}
              className="mt-3 inline-flex items-center gap-1 text-body-sm font-medium text-ink underline underline-offset-4"
            >
              LinkedIn
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </li>
    ))}
  </ul>
);

export default Founders;
