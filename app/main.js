// A deal finder: the list with live search, filters and sorting, and a page
// for each deal, on hash routes. The deals are in data.js, so the site needs no
// network to show them; each deal links out to its store.
//
//   #/                       the list (filters live in the controls)
//   #/?q=dyson&cat=Audio     the list, pre-filtered (used by screenshots)
//   #/deal/<id>              one deal, with its cross-store comparison
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { categories, deals, stores } from './data.js';
import { dealPage, list, missing } from './views.js';
import { dollarsOff, percentOff } from './verdict.js';

const app = document.getElementById('app');

function readState() {
  const hash = location.hash.replace(/^#\/?/, '');
  const [path, query = ''] = hash.split('?');
  const params = new URLSearchParams(query);
  return {
    path,
    q: params.get('q') ?? '',
    cat: params.get('cat') ?? '',
    store: params.get('store') ?? '',
    min: Number(params.get('min') ?? 0) || 0,
    sort: params.get('sort') ?? 'discount',
  };
}

function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  let out = deals.filter(
    (d) =>
      (q === '' || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) &&
      (state.cat === '' || d.category === state.cat) &&
      (state.store === '' || d.store === state.store) &&
      percentOff(d) >= state.min,
  );
  const by = {
    discount: (a, b) => percentOff(b) - percentOff(a) || dollarsOff(b) - dollarsOff(a),
    saving: (a, b) => dollarsOff(b) - dollarsOff(a),
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
  };
  out = [...out].sort(by[state.sort] ?? by.discount);
  return out;
}

function writeHash(state) {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.cat) params.set('cat', state.cat);
  if (state.store) params.set('store', state.store);
  if (state.min > 0) params.set('min', String(state.min));
  if (state.sort !== 'discount') params.set('sort', state.sort);
  const qs = params.toString();
  history.replaceState(null, '', `#/${qs ? `?${qs}` : ''}`);
}

function bindControls(state) {
  const q = document.getElementById('q');
  const cat = document.getElementById('cat');
  const store = document.getElementById('store');
  const min = document.getElementById('min');
  const sort = document.getElementById('sort');
  if (!q) return;
  const update = () => {
    state.q = q.value;
    state.cat = cat.value;
    state.store = store.value;
    state.min = Number(min.value);
    state.sort = sort.value;
    writeHash(state);
    renderList(state);
    const next = document.getElementById('q');
    next.focus();
    next.setSelectionRange(next.value.length, next.value.length);
  };
  q.addEventListener('input', update);
  cat.addEventListener('change', update);
  store.addEventListener('change', update);
  min.addEventListener('change', update);
  sort.addEventListener('change', update);
}

function renderList(state) {
  const filtered = applyFilters(state);
  app.innerHTML = list(deals, {
    ...state,
    filtered,
    categories,
    stores,
    storeCount: stores.length,
  }, deals.length);
  bindControls(state);
  document.title = 'Bargain Beacon — Black Friday deals, checked today';
}

function render() {
  window.__shotReady = false;
  const state = readState();
  const match = state.path.match(/^deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Bargain Beacon`;
    app.innerHTML = found ? dealPage(found, deals) : missing();
  } else {
    renderList(state);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
