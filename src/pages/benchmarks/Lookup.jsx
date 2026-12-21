import { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import BOARD_ROWS, { BOARD_FIELDS } from '../../data/readinessBoard.js';
import { signalReading } from '../../components/benchmarks/signalReading.js';
import { byDesc, fmt } from './format.js';
import { ScrollX, STICKY_FIRST, Head, DatasetName, ScoreCell, TextButton } from './parts.jsx';
import { FIELD_LABEL, STATE, SIGNAL_MEASURED, SIGNAL_BAND_CROSSERS, joinNames } from './boardData.js';

/**
 * The industry filter for the lookup: a button that opens every industry in
 * two columns with its count. Escape or a click outside closes it, and focus
 * goes back to the button.
 */
const IndustryMenu = ({ value, options, onChange }) => {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const trigger = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => {
      if (!box.current?.contains(e.target)) setOpen(false);
    };
    const escape = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', escape);
    box.current?.querySelector('[aria-pressed="true"]')?.focus();
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);
  const current = options.find((o) => o.id === value) ?? options[0];
  return (
    <div ref={box} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls="industry-menu"
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-body-sm text-ink transition-colors duration-150 hover:border-border-hover"
      >
        <span className="text-ink-muted">Industry</span>
        <span className="font-medium">{current.label}</span>
        <ChevronDown className={`h-4 w-4 text-ink-muted transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div
          id="industry-menu"
          className="absolute left-0 top-full z-40 mt-2 w-[min(42rem,calc(100vw-3rem))] rounded-xl border border-border bg-card p-2 shadow-lift"
        >
          <ul className="grid gap-0.5 sm:grid-cols-2">
            {options.map((o) => {
              const on = o.id === value;
              return (
                <li key={o.id || 'all'}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      onChange(o.id);
                      setOpen(false);
                      trigger.current?.focus();
                    }}
                    className={`flex w-full items-center justify-between gap-4 rounded-lg px-3 py-2 text-left text-body-sm ${
                      on ? 'bg-secondary font-medium text-ink' : 'text-ink-secondary hover:bg-secondary hover:text-ink'
                    }`}
                  >
                    <span>{o.label}</span>
                    <span className="tabular-nums text-ink-muted">{o.n}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};

const INDUSTRY_OPTIONS = [
  { id: '', label: 'All industries', n: BOARD_ROWS.length },
  ...BOARD_FIELDS.map((f) => ({ id: f.id, label: f.label, n: BOARD_ROWS.filter((r) => r.field === f.id).length })),
];

const FIRST = 10;

/** A dataset's predictive signal at the registered sample key; a dataset with no declared label has none to show. */
const LabelSignalCell = ({ rowKey }) => {
  const signal = signalReading(rowKey);
  if (!signal) return <span className="text-ink-muted">Not measured: no label declared</span>;
  return (
    <span className="block whitespace-nowrap">
      <span className="font-medium text-ink">{signal.words}</span>
      <span className="ml-2 tabular-nums text-ink-secondary">{signal.auc}</span>
      {signal.bands > 1 && <span className="block whitespace-normal text-ink-muted">Band changes with the sample key</span>}
    </span>
  );
};

/** Every dataset on the board, searchable by name or source and filtered by industry. */
export const Lookup = () => {
  const [query, setQuery] = useState('');
  const [field, setField] = useState('');
  const [all, setAll] = useState(false);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BOARD_ROWS.filter(
      (r) => (!field || r.field === field) && (!q || `${r.name} ${r.ref ?? ''} ${r.source ?? ''}`.toLowerCase().includes(q))
    ).sort(byDesc('score'));
  }, [query, field]);
  const shown = all ? rows : rows.slice(0, FIRST);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-3 border-y border-border py-3">
        <label className="relative flex min-w-[16rem] flex-1 items-center sm:max-w-sm">
          <span className="sr-only">Search datasets</span>
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-ink-muted" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or source"
            className="w-full rounded-lg border border-border bg-card py-2 pl-9 pr-3 text-body-sm text-ink placeholder:text-ink-muted"
          />
        </label>
        <IndustryMenu value={field} options={INDUSTRY_OPTIONS} onChange={setField} />
        <p className="text-body-sm tabular-nums text-ink-muted sm:ml-auto" aria-live="polite">
          {rows.length} of {BOARD_ROWS.length} datasets
        </p>
      </div>
      {rows.length === 0 ? (
        <p className="text-body text-ink-secondary">No dataset matches. Try another name, or all industries.</p>
      ) : (
        <ScrollX>
          <table className={`w-full min-w-[68rem] text-left text-body-sm ${STICKY_FIRST}`}>
            <caption className="sr-only">Datasets on the board, highest readiness first, with predictive signal where a label is declared</caption>
            <thead>
              <tr className="border-b border-ink">
                <Head>Dataset</Head>
                <Head>Industry</Head>
                <Head>Source</Head>
                <Head>Readiness</Head>
                <Head>Predictive signal</Head>
                <Head>Rows</Head>
                <Head>Picked as</Head>
                <Head>State</Head>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.key} className="border-b border-border align-top">
                  <th scope="row" className="py-3 pr-4 font-normal">
                    <DatasetName row={r} />
                  </th>
                  <td className="py-3 pr-4 text-ink-secondary">{FIELD_LABEL[r.field]}</td>
                  <td className="py-3 pr-4">
                    <span className="block text-ink">{r.source ?? 'Not recorded'}</span>
                    {r.ref && <span className="block max-w-[14rem] break-words text-ink-muted">{r.ref}</span>}
                  </td>
                  <td className="py-3 pr-4">
                    <ScoreCell score={r.score} />
                  </td>
                  <td className="py-3 pr-4">
                    <LabelSignalCell rowKey={r.key} />
                  </td>
                  <td className="py-3 pr-4 tabular-nums text-ink">{r.rows ? fmt(r.rows) : 'Not confirmed'}</td>
                  <td className="py-3 pr-4 text-ink-secondary">{r.group ? `Known ${r.group}` : 'Not labelled'}</td>
                  <td className="py-3 text-ink-secondary">{STATE[r.state]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollX>
      )}
      <p className="mt-4 max-w-prose text-body-sm text-ink-muted">
        Predictive signal is the AUC of a model that predicts the declared label from the other columns, read from the released appraisal at one sample key. {SIGNAL_MEASURED} datasets declare a label.{' '}
        {SIGNAL_BAND_CROSSERS.length > 0 && `${joinNames(SIGNAL_BAND_CROSSERS)} fall in a different band under other sample keys.`}
      </p>
      {rows.length > FIRST && (
        <div className="mt-4">
          <TextButton onClick={() => setAll(!all)}>{all ? `Show the first ${FIRST}` : `Show all ${rows.length}`}</TextButton>
        </div>
      )}
    </>
  );
};
