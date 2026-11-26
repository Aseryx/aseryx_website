/** Canonical Tally form URLs — single source of truth */
export const TALLY = {
  /** AI builder / dataset access requests */
  buyerAccess: 'https://tally.so/r/dWdWQq',
};

/** The buyer access form for one dataset: its slug rides along as `dataset`. */
export const buyerAccessFor = (slug) => `${TALLY.buyerAccess}?dataset=${encodeURIComponent(slug)}`;