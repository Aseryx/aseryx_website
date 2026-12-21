import Section from '../../components/common/Section.jsx';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import { BRIDGE } from '../../data/layerTests.js';
import ReadingPanel from '../../components/benchmarks/ReadingPanel.jsx';
import { signalPoints } from '../../components/benchmarks/signalReading.js';
import { fmt } from './format.js';
import { More } from './parts.jsx';
import { LAST_V } from './boardData.js';

const TwoReadings = () => (
      <Section spacing="none" className="py-12 md:py-16" aria-labelledby="two-readings">
        <SectionHeader id="two-readings" title="Wrong labels lower predictive signal. Repeated rows lower readiness." />
        <Card as="figure" aria-labelledby="two-readings" className="p-5 md:p-6">
          <div className="grid gap-10 md:grid-cols-2 [&>*]:min-w-0">
            <div>
              <h3 className="text-body font-semibold text-ink">
                {BRIDGE.wrongLabels.table}, {BRIDGE.wrongLabels.rows} rows
              </h3>
              <p className="mt-1 text-body-sm text-ink-muted">
                With {BRIDGE.wrongLabels.steps.slice(0, -1).map((t) => t.label).join(', ')} and {BRIDGE.wrongLabels.steps.at(-1).label} of the answers replaced.
              </p>
              <div className="mt-4 space-y-5">
                {['readiness', 'signal'].map((reading) => (
                  <ReadingPanel
                    key={reading}
                    steps={BRIDGE.wrongLabels.steps}
                    reading={reading}
                    ariaLabel={`${BRIDGE.wrongLabels.table} table, ${reading === 'readiness' ? 'readiness' : 'predictive signal'}: ${BRIDGE.wrongLabels.steps.map((t) => `${t.label} replaced, ${reading === 'readiness' ? t.readiness : signalPoints(t.signal * 1e6)}`).join('; ')}`}
                  />
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-body font-semibold text-ink">
                {BRIDGE.repeatedRows.table}, {BRIDGE.repeatedRows.notes} notes
              </h3>
              <p className="mt-1 text-body-sm text-ink-muted">
                Kept as one row per note and as {fmt(BRIDGE.repeatedRows.rows)} rows.
              </p>
              <div className="mt-4 space-y-5">
                {['readiness', 'signal'].map((reading) => (
                  <ReadingPanel
                    key={reading}
                    steps={BRIDGE.repeatedRows.steps}
                    reading={reading}
                    ariaLabel={`${BRIDGE.repeatedRows.table} table, ${reading === 'readiness' ? 'readiness' : 'predictive signal'}: ${BRIDGE.repeatedRows.steps.map((t) => `${t.label}, ${reading === 'readiness' ? t.readiness : signalPoints(t.signal * 1e6)}`).join('; ')}`}
                  />
                ))}
              </div>
            </div>
          </div>
          <More>
            <p>{`Two of the tables built from the 2,090 notes of a public medical-calculator dataset: the note's values as columns, the answer as the label. Wrong labels: ${BRIDGE.wrongLabels.steps[1].label} and ${BRIDGE.wrongLabels.steps[2].label} of the answers replaced by another answer of the same calculator, three copies each; the predictive signal shown is their mean, over a range of ${BRIDGE.wrongLabels.steps[1].range.join(' to ')} and ${BRIDGE.wrongLabels.steps[2].range.join(' to ')} across the copies. Readiness stays at 98 on every copy because it charges label conflicts in proportion to how finely a table's columns tell rows apart, and the ${BRIDGE.wrongLabels.table} inputs are coarse, so it cannot tell damage from natural label noise there. Repeated rows: one row per note scores ${BRIDGE.repeatedRows.steps[0].readiness}; keeping every row (${fmt(BRIDGE.repeatedRows.rows)} rows for ${BRIDGE.repeatedRows.notes} notes) scores ${BRIDGE.repeatedRows.steps[1].readiness}, and predictive signal reads the same. Both appraised by ${LAST_V}.0 with the label column declared; development readings, not a held-out test.`}</p>
          </More>
        </Card>
      </Section>
);

export default TwoReadings;
