// The "is it really a deal" verdict. Tiers come from the discount alone, so the
// signal is honest and checkable: no deal is ever called a low unless its source
// said so (see the deal's `note`). The evidence line always states the discount
// and what backs the verdict.

export function percentOff(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function dollarsOff(d) {
  return Math.round((d.was - d.price) * 100) / 100;
}

export function verdict(d) {
  const pct = percentOff(d);
  if (pct >= 50) return { rank: 0, label: 'Deep cut', cls: 'verdict-deep' };
  if (pct >= 35) return { rank: 1, label: 'Strong deal', cls: 'verdict-strong' };
  if (pct >= 20) return { rank: 2, label: 'Solid saving', cls: 'verdict-solid' };
  return { rank: 3, label: 'Modest saving', cls: 'verdict-modest' };
}

// One line of evidence for the verdict, shown on the card and the detail page.
export function verdictEvidence(d) {
  const pct = percentOff(d);
  const base = `${pct}% below the usual price ($${dollarsOff(d).toLocaleString('en-US')} saved)`;
  if (d.note) return `${base}. ${d.note}`;
  if (pct < 20) return `${base}. Small cut — check the price at the store before buying.`;
  return `${base}.`;
}

export function usd(n) {
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
}

export function checkedLabel(iso) {
  return (
    new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC'
  );
}
