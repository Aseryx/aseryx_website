import OwnerLogo from './OwnerLogo.jsx';

// Words that name a company's legal form or trade, not the company itself.
const NOT_NAME = new Set(['llc', 'ltd', 'inc', 's.', 'r.', 'o.', 'b.v.', 'law', 'firm']);

/**
 * The initials an owner's badge shows: the name before any comma, without its
 * legal form; one word gives its first two letters, more give the first
 * letter of up to four words ("Financial Modeling World Cup" is FMWC).
 */
const initialsOf = (name) => {
  const words = name
    .split(',')[0]
    .split(/\s+/)
    .filter((w) => w && !NOT_NAME.has(w.toLowerCase()));
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return words
    .slice(0, 4)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
};

/**
 * An owner's logo where their card has one, and otherwise a badge of their
 * initials in the site's own colours, so every owner shows a mark. Always
 * shown beside the owner's name in text, so both are decorative.
 */
const OwnerMark = ({ name, logo, className = 'h-10' }) =>
  logo ? (
    <OwnerLogo logo={logo} className={className} />
  ) : (
    <span
      aria-hidden="true"
      className={`inline-flex aspect-square shrink-0 items-center justify-center rounded-lg border border-border bg-secondary px-1 text-body-sm font-semibold tracking-wide text-ink ${className}`}
    >
      {initialsOf(name)}
    </span>
  );

export default OwnerMark;
