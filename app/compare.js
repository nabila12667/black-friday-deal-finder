// Cross-store comparison: the same product sold by more than one store.
// `group` in data.js links the listings; the detail page shows every other
// store's price for the same product, cheapest first, so a shopper can see
// at a glance where it costs least.

export function sameProduct(deals, deal) {
  return deals
    .filter((d) => d.group === deal.group)
    .sort((a, b) => a.price - b.price || a.store.localeCompare(b.store));
}

export function cheapestStore(deals, deal) {
  const rows = sameProduct(deals, deal);
  return rows.length > 0 ? rows[0] : deal;
}

export function isCheapest(deals, deal) {
  return cheapestStore(deals, deal).id === deal.id;
}
