import ProductClip from '../motion/product/ProductClip.jsx';

// What each clip shows, said for screen readers, since the words on screen are
// the app's. Recorded from the app on Dec 29, 2026 with sample companies and data.
const LABELS = {
  'list-dataset':
    'An owner lists a dataset at a monthly price, then opens its assessment: predictive signal 54, readiness 98 and the five checks behind it',
  'ask-license':
    'An AI company reads a dataset’s assessment, opens its passed threshold check and asks for a 6-month license, and its payment is held',
  'grant-access': 'The owner grants access, the payment is held for 7 days, and the receipt then shows the owner’s share',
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
