import { Fragment } from 'react';
import { NEW_TAB } from './links.js';

/** Lightweight markdown renderer for blog posts (headings, lists, callouts, figures, bold, links) */

function renderInline(text) {
  const parts = [];
  let remaining = text;
  let key = 0;

  while (remaining.length > 0) {
    const linkMatch = remaining.match(/\[([^\]]+)\]\(([^)]+)\)/);
    const boldMatch = remaining.match(/\*\*(.+?)\*\*/);

    const linkIdx = linkMatch ? remaining.indexOf(linkMatch[0]) : -1;
    const boldIdx = boldMatch ? remaining.indexOf(boldMatch[0]) : -1;

    let next = -1;
    let kind = null;

    if (linkIdx !== -1 && (boldIdx === -1 || linkIdx <= boldIdx)) {
      next = linkIdx;
      kind = 'link';
    } else if (boldIdx !== -1) {
      next = boldIdx;
      kind = 'bold';
    }

    if (next > 0) {
      parts.push(<span key={key++}>{remaining.slice(0, next)}</span>);
      remaining = remaining.slice(next);
    }

    if (kind === 'link' && linkMatch) {
      parts.push(
        <a
          key={key++}
          href={linkMatch[2]}
          className="text-ink underline decoration-brand underline-offset-4 hover:text-ink-secondary"
          {...NEW_TAB}
        >
          {linkMatch[1]}
        </a>,
      );
      remaining = remaining.slice(linkMatch[0].length);
      continue;
    }

    if (kind === 'bold' && boldMatch) {
      // A link may sit inside bold ("**See ... at [aseryx.xyz](...).**")
      parts.push(
        <strong key={key++} className="font-medium text-ink">
          {renderInline(boldMatch[1])}
        </strong>,
      );
      remaining = remaining.slice(boldMatch[0].length);
      continue;
    }

    parts.push(<span key={key++}>{remaining}</span>);
    break;
  }

  return parts;
}

// Running text keeps to about 70 characters a line; the post's title and
// headings may run wider in the same column.
const MEASURE = 'max-w-[38rem]';

/**
 * A figure is an image line with its caption on the very next line:
 *
 *   ![Alt text: what the chart shows, for screen readers](/images/blog/<slug>/fig1-name-2000x1091.png)
 *   Caption under the chart, which may use **bold** and [links](https://...).
 *
 * Image files carry their pixel size in the name (…-2000x1091.png), so the
 * page can reserve the figure's space before the image loads.
 *
 * Returns { src, alt, width, height, caption } for an image line, or null for
 * any other line. `nextLine` is undefined on the last line of a post.
 */
function parseFigure(line, nextLine) {
  // Greedy up to the last "](" and anchored at the line's end, because alt
  // text may hold brackets of its own, such as "(78.1%)"
  const image = line.match(/^!\[(.*)\]\((\S+)\)$/);
  if (!image) return null;
  const [, alt, src] = image;

  // A file named without its size still shows; it just can't reserve space
  const size = src.match(/-(\d+)x(\d+)\.\w+$/);

  // No caption when the next line is blank, missing, or a block of its own
  const caption = nextLine && nextLine.trim() !== '' && !startsBlock(nextLine) ? nextLine : '';

  return {
    src,
    alt,
    width: size ? Number(size[1]) : undefined,
    height: size ? Number(size[2]) : undefined,
    caption,
  };
}

/** A line that starts its own block, so it never joins the paragraph above it. */
function startsBlock(line) {
  return line.startsWith('## ') || line.startsWith('- ') || line.startsWith('> ') || line.startsWith('![');
}

export function renderBlogContent(content) {
  const lines = content.trim().split('\n');
  const elements = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith('## ')) {
      elements.push(
        <h2
          key={i}
          className="mt-12 mb-5 text-page-title font-semibold text-ink"
        >
          {line.slice(3)}
        </h2>,
      );
      i++;
      continue;
    }

    if (line.startsWith('- ')) {
      const items = [];
      while (i < lines.length && lines[i].startsWith('- ')) {
        items.push(lines[i].slice(2));
        i++;
      }
      elements.push(
        <ul key={`ul-${i}`} className={`my-6 space-y-3 ${MEASURE}`}>
          {items.map((item, idx) => (
            <li
              key={idx}
              className="border-l-2 border-brand-tint-border pl-4 text-prose text-ink"
            >
              {renderInline(item)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // A callout, such as a TL;DR or an About box: one or more "> " lines
    if (line.startsWith('> ')) {
      const quoted = [];
      while (i < lines.length && lines[i].startsWith('> ')) {
        quoted.push(lines[i].slice(2));
        i++;
      }
      elements.push(
        <blockquote
          key={`q-${i}`}
          className={`my-8 space-y-3 border-l-2 border-brand bg-secondary px-5 py-4 ${MEASURE}`}
        >
          {quoted.map((text, idx) => (
            <p key={idx} className="text-prose text-ink">
              {renderInline(text)}
            </p>
          ))}
        </blockquote>,
      );
      continue;
    }

    const figure = parseFigure(line, lines[i + 1]);
    if (figure) {
      elements.push(
        <figure key={`f-${i}`} className="my-10">
          <img
            src={figure.src}
            alt={figure.alt}
            width={figure.width}
            height={figure.height}
            loading="lazy"
            decoding="async"
            // Charts carry their own background, so the page's shows through
            // only while the image loads
            className="h-auto w-full rounded-2xl border border-border"
          />
          {figure.caption && (
            <figcaption className={`mt-3 text-body-lg text-ink-secondary ${MEASURE}`}>
              {renderInline(figure.caption)}
            </figcaption>
          )}
        </figure>,
      );
      i += figure.caption ? 2 : 1;
      continue;
    }

    if (line.trim() === '') {
      i++;
      continue;
    }

    // Lines with no blank line between them are one paragraph, broken where
    // the text breaks: an FAQ's bold question over its answer.
    const start = i;
    const paragraph = [line];
    i++;
    while (i < lines.length && lines[i].trim() !== '' && !startsBlock(lines[i])) {
      paragraph.push(lines[i]);
      i++;
    }
    elements.push(
      <p key={start} className={`mb-6 text-prose text-ink ${MEASURE}`}>
        {paragraph.map((text, idx) => (
          <Fragment key={idx}>
            {idx > 0 && <br />}
            {renderInline(text)}
          </Fragment>
        ))}
      </p>,
    );
  }

  return elements;
}