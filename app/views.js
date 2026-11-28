// HTML for each page, built from the deal data. Every value is escaped before
// it goes into the page. The list shows the verdict chip, the discount and the
// check time on every card; the detail page adds the verdict evidence, the
// cross-store comparison and the source.

import { dollarsOff, percentOff, usd, verdict, verdictEvidence, checkedLabel } from './verdict.js';
import { isCheapest, sameProduct } from './compare.js';

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const CATEGORY_COLORS = {
  Audio: 'tile-audio',
  TVs: 'tile-tvs',
  Gaming: 'tile-gaming',
  'Laptops & phones': 'tile-laptops',
  'Home & kitchen': 'tile-home',
  Toys: 'tile-toys',
  'Smart home': 'tile-smart',
};

export function monogram(title) {
  return title
    .split(/\s+/)
    .filter((w) => /^[A-Za-z0-9]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

export function card(d, all) {
  const v = verdict(d);
  const best = isCheapest(all, d) && sameProduct(all, d).length > 1;
  return `<article class="card">
  <a class="card-tile ${CATEGORY_COLORS[d.category] || 'tile-audio'}" href="#/deal/${encodeURIComponent(d.id)}" aria-label="${escape(d.title)}">${escape(monogram(d.title))}</a>
  <div class="card-body">
    <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
    <p class="card-meta"><span class="store">${escape(d.store)}</span> · ${escape(d.category)}${best ? ' · <span class="cheapest">Cheapest here</span>' : ''}</p>
    <p class="card-price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">−${percentOff(d)}%</span></p>
    <p class="card-save">You save ${usd(dollarsOff(d))}</p>
    <p><span class="chip ${v.cls}">${escape(v.label)}</span> <span class="checked">Checked ${escape(checkedLabel(d.checked))}</span></p>
    <p class="card-links"><a class="btn" href="#/deal/${encodeURIComponent(d.id)}">View deal</a> <a class="btn btn-store" href="${escape(d.url)}" rel="noopener">At ${escape(d.store)} ↗</a></p>
  </div>
</article>`;
}

export function list(deals, state, total) {
  const shown = state.filtered.length;
  const totalSaved = state.filtered.reduce((s, d) => s + dollarsOff(d), 0);
  return `<section class="hero">
  <h1>Black Friday deals, checked today</h1>
  <p>${total} real deals from ${escape(state.storeCount)} stores, each with its sale price, usual price and the time it was checked. No inflated “was” prices: the verdict on every deal says plainly whether it is really a deal.</p>
  <p class="hero-stats"><strong>${total} deals</strong> · <strong>${usd(Math.round(totalSaved))} total savings on this page</strong> · <strong>Ends 30 Nov</strong></p>
</section>
<section class="controls" aria-label="Search and filter deals">
  <label>Search <input type="search" id="q" value="${escape(state.q)}" placeholder="Try “Dyson” or “TV”"></label>
  <label>Category <select id="cat"><option value="">All categories</option>${state.categories
    .map((c) => `<option value="${escape(c)}"${state.cat === c ? ' selected' : ''}>${escape(c)}</option>`)
    .join('')}</select></label>
  <label>Store <select id="store"><option value="">All stores</option>${state.stores
    .map((s) => `<option value="${escape(s)}"${state.store === s ? ' selected' : ''}>${escape(s)}</option>`)
    .join('')}</select></label>
  <label>Discount <select id="min"><option value="0"${state.min === 0 ? ' selected' : ''}>Any discount</option><option value="20"${state.min === 20 ? ' selected' : ''}>20% off or more</option><option value="30"${state.min === 30 ? ' selected' : ''}>30% off or more</option><option value="50"${state.min === 50 ? ' selected' : ''}>50% off or more</option></select></label>
  <label>Sort <select id="sort"><option value="discount"${state.sort === 'discount' ? ' selected' : ''}>Biggest discount</option><option value="saving"${state.sort === 'saving' ? ' selected' : ''}>Biggest saving ($)</option><option value="price-asc"${state.sort === 'price-asc' ? ' selected' : ''}>Lowest price</option><option value="price-desc"${state.sort === 'price-desc' ? ' selected' : ''}>Highest price</option></select></label>
</section>
<p class="count" role="status">Showing ${shown} of ${total} deals${state.q || state.cat || state.store || state.min > 0 ? ' — <a href="#/">clear filters</a>' : ''}</p>
${shown === 0 ? '<p class="empty">No deal matches. Try a different search or loosen a filter.</p>' : `<div class="grid">${state.filtered.map((d) => card(d, deals)).join('')}</div>`}
<section class="how">
  <h2>How the verdict works</h2>
  <p><span class="chip verdict-deep">Deep cut</span> 50% off or more. <span class="chip verdict-strong">Strong deal</span> 35–49% off. <span class="chip verdict-solid">Solid saving</span> 20–34% off. <span class="chip verdict-modest">Modest saving</span> under 20% off. The verdict comes from the discount alone — a deal is only called a low when its source said so. Every deal names its store, its source and the time its price was checked; prices change fast, so confirm at the store before you buy.</p>
</section>`;
}

export function dealPage(d, all) {
  const v = verdict(d);
  const others = sameProduct(all, d);
  const comparison =
    others.length > 1
      ? `<section class="compare"><h2>Same product, other stores</h2>
<table><thead><tr><th>Store</th><th>Price</th><th>Usual</th><th>Off</th><th></th></tr></thead><tbody>
${others
  .map(
    (o) =>
      `<tr${o.id === d.id ? ' class="this-row"' : ''}><td>${escape(o.store)}</td><td><strong>${usd(o.price)}</strong></td><td><s>${usd(o.was)}</s></td><td>−${percentOff(o)}%</td><td>${o.id === d.id ? 'This deal' : `<a href="#/deal/${encodeURIComponent(o.id)}">View</a>`}</td></tr>`,
  )
  .join('')}
</tbody></table></section>`
      : `<section class="compare"><h2>Same product, other stores</h2><p>No other store on this board lists this product — this is the only price we checked for it.</p></section>`;
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="detail-tile ${CATEGORY_COLORS[d.category] || 'tile-audio'}">${escape(monogram(d.title))}</div>
  <div>
    <h1>${escape(d.title)}</h1>
    <p class="card-meta"><span class="store">${escape(d.store)}</span> · ${escape(d.category)} · Sale ends ${escape(d.ends)}</p>
    <p class="detail-price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">−${percentOff(d)}%</span></p>
    <p class="card-save">You save ${usd(dollarsOff(d))} off the usual price.</p>
    <p><span class="chip ${v.cls}">${escape(v.label)}</span></p>
    <p class="evidence"><strong>Is it really a deal?</strong> ${escape(verdictEvidence(d))}</p>
    <p class="card-links"><a class="btn btn-big" href="${escape(d.url)}" rel="noopener">Find it at ${escape(d.store)} ↗</a></p>
    <dl class="facts">
      <dt>Checked</dt><dd>${escape(checkedLabel(d.checked))}</dd>
      <dt>Price read in</dt><dd>${escape(d.source)}</dd>
      <dt>Sale ends</dt><dd>${escape(d.ends)}</dd>
    </dl>
  </div>
</article>
${comparison}`;
}

export function missing() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
