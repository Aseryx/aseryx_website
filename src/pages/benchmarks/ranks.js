/** Each row's rank by a value, highest first; tied rows share a rank. */
export const rankBy = (rows, value) => new Map(rows.map((r) => [r.key, 1 + rows.filter((o) => value(o) > value(r)).length]));

/** Each row's place down a column of a rank chart (ties in name order) and its rank. */
export const placeBy = (rows, value) => {
  const rank = rankBy(rows, value);
  const order = [...rows].sort((a, b) => value(b) - value(a) || a.name.localeCompare(b.name));
  return new Map(order.map((r, slot) => [r.key, { slot, rank: rank.get(r.key) }]));
};
