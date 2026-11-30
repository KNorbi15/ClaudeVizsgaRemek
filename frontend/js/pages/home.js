// Főoldal: hero kereső, kategóriák, legjobbra értékelt és legújabb receptek.
import { api } from '../api.js';
import { h, icon, render } from '../dom.js';
import { init, errorState } from '../layout.js';
import { recipeGrid, loading, emptyState } from '../components.js';

const main = document.getElementById('main');
main.classList.remove('page');

function hero(stats) {
  const searchForm = h(
    'form',
    { class: 'search-bar', role: 'search', action: '/recipes.html', method: 'get' },
    h('label', { for: 'hero-search', class: 'visually-hidden' }, 'Keresés receptek között'),
    h('input', { id: 'hero-search', name: 'q', type: 'search', placeholder: 'Mit főznél ma? pl. gulyás, palacsinta…' }),
    h('button', { class: 'btn btn-primary', type: 'submit', 'aria-label': 'Keresés' }, icon('search'), h('span', { class: 'hide-sm' }, 'Keresés'))
  );

  return h(
    'section',
    { class: 'hero' },
    h(
      'div',
      { class: 'container hero-inner' },
      h(
        'div',
        {},
        h('span', { class: 'chip chip-green' }, 'Közösségi receptkönyv'),
        h('h1', {}, 'Your recipes. Your kitchen. ', h('em', {}, 'Your inspiration.')),
        h('p', { class: 'hero-lead' }, 'Fedezz fel házi recepteket, mentsd el a kedvenceidet, számold át az adagokat, és készíts bevásárlólistát egy kattintással.'),
        searchForm,
        h(
          'div',
          { class: 'hero-stats' },
          h('div', {}, h('strong', {}, String(stats.recipes)), h('span', { class: 'muted' }, 'recept')),
          h('div', {}, h('strong', {}, String(stats.categories)), h('span', { class: 'muted' }, 'kategória')),
          h('div', {}, h('strong', {}, '100%'), h('span', { class: 'muted' }, 'házi ízek'))
        )
      ),
      h(
        'div',
        { class: 'hero-art' },
        h('img', { src: '/assets/img/leves.svg', alt: '' }),
        h('div', { class: 'hero-badge' }, icon('fridge'), h('a', { href: '/ingredient-search.html' }, 'Mi van a hűtőben? Keress alapanyag szerint →'))
      )
    )
  );
}

function categoryStrip(categories) {
  return h(
    'div',
    { class: 'category-strip', role: 'list' },
    categories.map((category) =>
      h('a', { href: `/recipes.html?category=${category.id}`, class: 'chip', role: 'listitem' }, `${category.name} · ${category.recipeCount}`)
    )
  );
}

function section(title, link, content) {
  return h(
    'section',
    { class: 'section' },
    h('div', { class: 'container' }, h('div', { class: 'section-header' }, h('h2', {}, title), link), content)
  );
}

function features() {
  const items = [
    ['heart', 'Kedvencek', 'Egy kattintással mentsd el, amit később megfőznél.'],
    ['servings', 'Adagkalkulátor', 'A hozzávalók automatikusan átszámolódnak bármennyi főre.'],
    ['basket', 'Bevásárlólista', 'A receptből lista lesz, a boltban pedig kipipálhatod a tételeket.'],
  ];
  return h(
    'div',
    { class: 'feature-band card' },
    items.map(([name, title, text]) =>
      h('div', { class: 'feature' }, h('span', { class: 'feature-icon' }, icon(name)), h('div', {}, h('h3', {}, title), h('p', {}, text)))
    )
  );
}

async function start() {
  await init('home');
  const app = document.getElementById('app');
  app.classList.remove('container');
  render(app, loading());

  try {
    const [categories, topRated, newest] = await Promise.all([
      api.get('/categories'),
      api.get('/recipes?sort=rating&limit=4'),
      api.get('/recipes?sort=newest&limit=8'),
    ]);

    render(
      app,
      hero({ recipes: newest.pagination.totalItems, categories: categories.length }),
      h('div', { class: 'container' }, categoryStrip(categories)),
      section('Legjobbra értékelt', h('a', { href: '/recipes.html?sort=rating' }, 'Összes →'), topRated.items.length ? recipeGrid(topRated.items) : emptyState('Még nincs értékelt recept.')),
      h('section', { class: 'section' }, h('div', { class: 'container' }, features())),
      section('Legújabb receptek', h('a', { href: '/recipes.html' }, 'Összes →'), newest.items.length ? recipeGrid(newest.items) : emptyState('Még nincs recept.', 'Legyél te az első, aki feltölt egyet!'))
    );
  } catch (error) {
    render(app, h('div', { class: 'container page' }, errorState(error)));
  }
}

start();
