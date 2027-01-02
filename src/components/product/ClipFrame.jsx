import ProductClip from '../motion/product/ProductClip.jsx';

// What each clip shows, said for screen readers, since the words on screen are
// the app's. Recorded from the app on Dec 29, 2026 with sample companies and data.
const LABELS = {
  'list-and-assess':
    'An owner lists a dataset at $180 a month, then opens its assessment: predictive signal 54, readiness 98 and the five checks behind readiness',
  'check-and-request':
    'An AI company reads a dataset’s two readings, opens its passed threshold check and requests a 6-month license for $1,080, which is held until the owner decides',
  'grant-and-receipt':
    'The owner sees a $1,080 request with $864 as their share and grants access. The payment is held for 7 days, then the receipt shows $864 released to them',
};

/**
 * A product clip in a frame: a real flow in the Aseryx app, 16:10 and sharp up
 * to 800px wide (public/motion/clips). Framed like the site's other product
 * moments (Card lift): the app's own white or near-black would otherwise run
 * into the page, and the card surface holds the frame before the poster loads.
 */
const ClipFrame = ({ name, className = '' }) => (
  <ProductClip
    name={name}
    base="/motion/clips"
    label={LABELS[name]}
    className={`w-full max-w-[50rem] overflow-hidden rounded-2xl border border-border bg-card shadow-lift ${className}`}
  />
);

export default ClipFrame;
