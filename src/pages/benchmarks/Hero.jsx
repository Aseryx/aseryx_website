import PageHero from '../../components/common/PageHero.jsx';
import CtaButton from '../../components/common/CtaButton.jsx';
import Button from '../../components/common/Button.jsx';
import { RUN } from './methodData.jsx';

const Hero = () => (
      <PageHero
        title="How we test the Aseryx Dataset Assessment"
        lede="Every assessment gives two separate readings, readiness and predictive signal. We test each one on public data and publish the results, including where it got it wrong."
        actions={
          <>
            <CtaButton action="previewScore" />
            <Button href="#lookup" variant="standard">
              Look up a dataset
            </Button>
          </>
        }
        aside={
          <div className="lg:pl-8">
            <h2 className="text-body font-semibold text-ink">This run</h2>
            <dl className="mt-3 border-t border-border">
              {RUN.map(({ label, text }) => (
                <div key={label} className="border-b border-border py-4">
                  <dt className="text-body-sm text-ink-muted">{label}</dt>
                  <dd className="mt-1 text-body text-ink">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        }
      />
);

export default Hero;
