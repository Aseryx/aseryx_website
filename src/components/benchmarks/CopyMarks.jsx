import { SIGNAL_COLOR } from './bandColor.js';

/** Planted copies of the label, one mark a table, filled where it was flagged; beside them the flags on the same tables clean. */
const CopyMarks = ({ planted, clean }) => (
  <div>
    <dl className="grid grid-cols-2 gap-x-6">
      {[
        [planted, 'planted copies of the label flagged'],
        [clean, 'clean tables flagged'],
      ].map(([share, text]) => (
        <div key={text} className="flex flex-col">
          <dt className="order-2 mt-2 text-body-sm text-ink-secondary">{text}</dt>
          <dd className="text-[2rem] font-semibold leading-none tabular-nums text-ink">
            {share.flagged} of {share.of}
          </dd>
        </div>
      ))}
    </dl>
    <ul className="mt-5 flex flex-wrap gap-1.5" aria-label={`${planted.of} tables with a planted copy: ${planted.flagged} flagged, ${planted.of - planted.flagged} missed`}>
      {Array.from({ length: planted.of }, (_, i) => (
        <li key={i} className={`h-3 w-3 rounded-full ${i < planted.flagged ? SIGNAL_COLOR.bg : 'border-2 border-ink-muted'}`} />
      ))}
    </ul>
  </div>
);

export default CopyMarks;
