import { BOARD, BOARD_FIELDS } from '../../data/readinessBoard.js';
import { ROWS } from '../../data/boardRows.js';
import { RELEASES, SELECTION } from '../../data/layerTests.js';
import { NEW_TAB } from '../../utils/links.js';
import { HELDOUT9, PROOFS } from '../../data/versionTests.js';
import { ArrowUpRight } from 'lucide-react';
import { SOURCED, LAST_V, LAST_TESTED, FIRST_V, HELD_V } from './boardData.js';
import { SET9_FILES } from './testData.jsx';

export const RUN = [
  { label: 'Live now', text: `Assessment ${BOARD.version}, since ${BOARD.frozen}` },
  {
    label: 'Board',
    text: `${ROWS.length} public tables in ${BOARD_FIELDS.length} industries; ${SOURCED} from OpenML and Hugging Face, ${ROWS.length - SOURCED} with no recorded download source`,
  },
  { label: 'Unseen data', text: `No held-out set has scored ${LAST_V} yet; sets 7 to 15 tested earlier versions` },
  {
    label: 'Archived',
    text: (
      <>
        {RELEASES.map((r) => (
          <span key={r.id} className="block">
            Research release {r.id}:{' '}
            <a className="underline underline-offset-2 hover:text-ink-secondary" href={`https://doi.org/${r.doi}`} {...NEW_TAB}>
              {r.doi}
            </a>
          </span>
        ))}
      </>
    ),
  },
];

export const RESEARCH = 'https://github.com/Aseryx/aseryx_research';

// How each test is run; the ids are linked from outside the page
export const HOW_WE_TEST = [
  {
    title: 'Labels come before scores',
    text: "In a held-out set each file is labelled good or dirty from what its publisher documents: checks and validation for good, a stated defect for dirty. No label comes from looking at the data. On the board, each dataset's label comes from its reputation and was written down before scoring.",
  },
  {
    id: 'registration',
    title: 'Registered before download',
    text: `A held-out set is written down before any file is downloaded: the files, their labels, the pass marks, the rules for leaving a file out and how versions will be compared. Set 9 was registered on Nov 9, 2026 with ${HELDOUT9.registered} files and no prediction for any version. ${SET9_FILES} were kept; the other ${
      HELDOUT9.registered - SET9_FILES
    } were left out: ${HELDOUT9.excludedByRule} under the registered rules (a download that failed or broke a safety check, or a count that differed from the publisher's), ${
      HELDOUT9.twinsWithoutOriginal
    } copies whose originals were left out, and 1 copy our tool could not build.`,
  },
  {
    title: 'Scored once, on a frozen score',
    text: 'The score is frozen first. Every downloaded file is kept unchanged with its SHA-256, and each version scores those copies once. After that the set counts as files the score has seen, and the next test needs a new set.',
  },
  {
    id: 'gate',
    title: 'A gate on every change',
    text: "No change to the score ships until it has run the same gate: its marks on the 439-file corpus beside the live version's, every file whose score moved, the attack cases, which must pass, and a set of small files whose results must stay the same.",
  },
  {
    id: 'proofs',
    title: 'A proof for every score',
    text: `For ${LAST_V}, every score comes with a proof that it was worked out by the same fixed method. We made and checked one for all ${PROOFS.files} files we tune on, and each matched the score. Making a proof took a median of ${PROOFS.proveMsMedian} ms and at most ${PROOFS.proveMsMax} ms; checking one took about ${PROOFS.verifyMsMedian} ms, on one machine. The ${LAST_TESTED} proofs for every file of held-out set 9 are published, so anyone can check them without seeing how the score is worked out. A proof shows the score follows from what was counted in the file, under a method fixed beforehand. It does not show the counting itself was right.`,
    links: [{ href: `${RESEARCH}/tree/main/heldout9#proofs-for-v11`, label: 'Check the proofs' }],
  },
  {
    id: 'replication',
    title: 'Every version can be run again',
    text: `We keep what it takes to run every version from ${FIRST_V} to ${LAST_V} as it was when frozen. Running one again gives the scores recorded for it, which is how ${FIRST_V} to 0.9 could be scored on sets 8 and 9 after the fact.`,
  },
  {
    id: 'record',
    title: 'The full record is public',
    text: 'Every held-out set we publish comes with its registration, every file with its source, licence and SHA-256, each version\'s score per file, the intervals and every exclusion. Each release is archived on Zenodo with a DOI, so it can be cited and stays as published. From set 10 on, each registration is published and timestamped before any file is downloaded.',
    links: [
      { href: RESEARCH, label: 'Aseryx research on GitHub' },
      { href: 'https://doi.org/10.5281/zenodo.24117307', label: 'DOI 10.5281/zenodo.24117307' },
    ],
  },
  {
    id: 'limits',
    title: "What this doesn't show yet",
    text: `On files they had not seen, ${FIRST_V} to ${LAST_TESTED} ranked good above dirty no better than ${FIRST_V}, and the lead of ${HELD_V} over 0.12 on sets 11 and 12 is within the margin. ${LAST_V} has scored no held-out set yet. A held-out set has about a hundred labelled files, so only large differences are clear. The attack cases grew with the versions. Which wrong cells each version catches and misses is not measured yet. The engines aren't public, so others can't yet run the score themselves.`,
  },
];

// Dated results, newest first
export const RESULTS_LOG = [
  {
    date: 'Dec 15, 2026',
    text: `Two research releases archived on Zenodo. Release A (DOI ${RELEASES[0].doi}) holds the held-out set records and the 0.13.1, 0.13.2 and 0.14 version records. Release B (DOI ${RELEASES[1].doi}) holds the training-value tests: models fine-tuned on clean and damaged copies of real tables, whether predictive signal and readiness pick better training data, and where nothing could be gained. On Qwen3.5-2B, the half of a training set predictive signal picks scored ${SELECTION.llm2.gap[0].toFixed(1)} points above a random half and level with all ten blocks.`,
    links: [
      { href: `https://doi.org/${RELEASES[0].doi}`, label: `Release A, ${RELEASES[0].doi}` },
      { href: `https://doi.org/${RELEASES[1].doi}`, label: `Release B, ${RELEASES[1].doi}` },
      { href: `${RESEARCH}/tree/main/training-value`, label: 'The training-value record on GitHub' },
    ],
  },
  {
    date: 'Dec 10, 2026',
    text: `${LAST_V} live in the product. No held-out set has scored ${LAST_V} yet. On the tests used while it was developed, which carry no claim about unseen data: 225 of 240 row samples keep their full file's score range, within 5 points; 70 of 70 property attack cases hold; on set 9, already seen, it is level with ${HELD_V} on every mark.`,
    links: [{ href: `${RESEARCH}/tree/main/0-14`, label: 'The release on GitHub' }],
  },
  {
    date: 'Dec 4, 2026',
    text: `${HELD_V} updated in the product. Blank answers to questions a row was never asked are excused. Rare values in small tables are allowed for. Copies with one edited column count as duplicates. Labels such as <=50K and >50K stay apart. Held-out sets 13 to 15 are published; none had enough files to decide. ${LAST_TESTED}, 0.12 and ${HELD_V} were scored with the same inputs on sets 7 and 8 and on the attack cases.`,
    links: [{ href: `${RESEARCH}/tree/main/heldout15`, label: 'Held-out set 15 on GitHub' }, { href: `${RESEARCH}/tree/main/v13-2`, label: 'The release on GitHub' }],
  },
  {
    date: 'Dec 3, 2026',
    text: `Held-out set 12 registered and timestamped before download, then scored once by ${HELD_V} and 0.12, with every result published beside it.`,
    links: [{ href: `${RESEARCH}/tree/main/heldout12`, label: 'Held-out set 12 on GitHub' }],
  },
  {
    date: 'Dec 1, 2026',
    text: `${HELD_V} live in the product: blanks cost their share of the cells, and a second layer, measured in a secure enclave, describes what a table can teach a model about its label. Held-out set 11 scored once by ${HELD_V} and 0.12.`,
    links: [{ href: `${RESEARCH}/tree/main/heldout11`, label: 'Held-out set 11 on GitHub' }],
  },
  {
    date: 'Nov 24, 2026',
    text: `0.12 live in the product, scored from the data alone. Held-out set 10 scored once by 0.12 and ${LAST_TESTED}: level.`,
    links: [{ href: `${RESEARCH}/tree/main/heldout10`, label: 'Held-out set 10 on GitHub' }],
  },
  {
    date: 'Nov 10, 2026',
    text: `Held-out set 9 published in full, with a proof of every ${LAST_TESTED} score that anyone can check.`,
    links: [{ href: `${RESEARCH}/tree/main/heldout9`, label: 'Held-out set 9 on GitHub' }],
  },
  {
    date: 'Nov 9, 2026',
    text: `Held-out set 9 registered, then scored once by every version from ${FIRST_V} to ${LAST_TESTED}. ${FIRST_V} to 0.9 scored on the set 8 files that could be rebuilt. Attack cases and sample tests run on every version, and 95% intervals added to every comparison.`,
  },
  { date: 'Oct 30, 2026', text: `${LAST_TESTED} frozen and live in the product. Held-out set 8 scored once on 0.10 and ${LAST_TESTED}; neither met all its marks.` },
  { date: 'Oct 23, 2026', text: `0.10 replaced ${FIRST_V} in the product.` },
];

/** Dated results, newest first. */
export const ResultsLog = ({ entries }) => (
  <ol className="grid gap-x-12 md:grid-cols-2">
    {entries.map((entry) => (
      <li key={entry.date} className="border-t border-border py-5">
        <h3 className="text-heading-lg text-ink">{entry.date}</h3>
        <p className="mt-1 text-body text-ink-secondary">{entry.text}</p>
        {entry.links && (
          <span className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
            {entry.links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                {...NEW_TAB}
                className="inline-flex items-center gap-1 rounded text-body-sm font-medium text-ink underline decoration-border underline-offset-4 hover:decoration-ink"
              >
                {l.label}
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="sr-only"> (opens in new tab)</span>
              </a>
            ))}
          </span>
        )}
      </li>
    ))}
  </ol>
);
