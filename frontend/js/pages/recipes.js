// Receptek böngészése: keresés, szűrés, rendezés, lapozás.
// A szűrők az URL-ben is megjelennek, így a találati oldal megosztható és a Vissza gomb is működik.
import { api, toQuery } from '../api.js';
import { h, render } from '../dom.js';
import { init, errorState } from '../layout.js';
import { recipeGrid, loading, emptyState, pagination } from '../components.js';

const SORTS = { newest: 'Legújabb', rating: 'Legjobbra értékelt', time: 'Leggyorsabb', title: 'Név szerint', oldest: 'Legrégebbi' };
const DIFFICULTIES = { '': 'Bármilyen nehézség', easy: 'Könnyű', medium: 'Közepes', hard: 'Nehéz' };
const TIMES = { '': 'Bármennyi idő', 30: 'Legfeljebb 30 perc', 60: 'Legfeljebb 1 óra', 120: 'Legfeljebb 2 óra' };

function readFilters() {
  const params = new URLSearchParams(window.location.search);
  return {
    q: params.get('q') || '',
    category: params.get('category') || '',
    difficulty: params.get('difficulty') || '',
    maxTime: params.get('maxTime') || '',
    sort: params.get('sort') || 'newest',
    page: Number(params.get('page')) || 1,
  };
}

function select(name, label, options, value) {
  return h(
    'div',
    { class: 'field' },
    h('label', { for: `filter-${name}`, class: 'visually-hidden' }, label),
    h('select', { id: `filter-${name}`, name }, Object.entries(options).map(([key, text]) => h('option', { value: key, selected: String(key) === String(value) }, text)))
  );
}

async function start() {
  await init('recipes');
  const app = document.getElementById('app');
  const categories = await api.get('/categories').catch(() => []);

  const results = h('div', { id: 'results' });
  const filters = readFilters();
  const categoryOptions = { '': 'Minden kategória', ...Object.fromEntries(categories.map((c) => [c.id, c.name])) };

  const form = h(
    'form',
    { class: 'filters', role: 'search' },
    h(
      'div',
      { class: 'field filter-search' },
      h('label', { for: 'filter-q', class: 'visually-hidden' }, 'Keresés'),
      h('input', { id: 'filter-q', name: 'q', type: 'search', placeholder: 'Keresés címben, leírásban…', value: filters.q })
    ),
    select('category', 'Kategória', categoryOptions, filters.category),
    select('difficulty', 'Nehézség', DIFFICULTIES, filters.difficulty),
    select('maxTime', 'Elkészítési idő', TIMES, filters.maxTime),
    select('sort', 'Rendezés', SORTS, filters.sort)
  );

  render(
    app,
    h('div', { class: 'page-header' }, h('div', {}, h('h1', {}, 'Receptek'), h('p', { class: 'muted' }, 'Böngéssz a közösség receptjei között.'))),
    form,
    results
  );

  async function load(page = 1) {
    const current = Object.fromEntries(new FormData(form).entries());
    const params = { ...current, page: page > 1 ? page : '' };
    history.replaceState(null, '', `/recipes.html${toQuery(params)}`);
    render(results, loading());

    try {
      const data = await api.get(`/recipes${toQuery({ ...current, page, limit: 12 })}`);
      if (data.items.length === 0) {
        render(results, emptyState('Nincs a keresésnek megfelelő recept.', 'Próbálj kevesebb szűrőt vagy más kulcsszót!'));
        return;
      }
      render(
        results,
        h('p', { class: 'result-count' }, `${data.pagination.totalItems} recept`),
        recipeGrid(data.items),
        pagination(data.pagination, (next) => {
          load(next);
          window.scrollTo({ top: 0 });
        })
      );
    } catch (error) {
      render(results, errorState(error));
    }
  }

  // Szöveges keresésnél kis késleltetés, hogy ne minden leütésnél kérdezzünk le.
  let timer;
  form.addEventListener('input', (event) => {
    clearTimeout(timer);
    timer = setTimeout(() => load(1), event.target.name === 'q' ? 350 : 0);
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    load(1);
  });

  load(filters.page);
}

start();
