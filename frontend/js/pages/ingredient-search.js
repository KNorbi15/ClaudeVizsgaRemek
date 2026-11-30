// "Mi van itthon?" – alapanyagkereső. A felhasználó kiválasztja a meglévő alapanyagait,
// a szerver pedig visszaadja, mely receptekhez van meg a legtöbb hozzávaló.
import { api, toQuery } from '../api.js';
import { h, render, icon } from '../dom.js';
import { init, errorState } from '../layout.js';
import { recipeGrid, loading, emptyState } from '../components.js';

const selected = new Map(); // id → név

function matchInfo(recipe) {
  const { matched, total, missing } = recipe.match;
  const percent = Math.round((matched / total) * 100);
  return h(
    'div',
    { class: 'match-info' },
    h('div', { class: 'row', style: 'justify-content: space-between' }, h('strong', {}, `${matched} / ${total} hozzávaló megvan`), h('span', { class: 'chip chip-green' }, `${percent}%`)),
    h('div', { class: 'match-bar', 'aria-hidden': 'true' }, h('span', { style: `width: ${percent}%` })),
    missing.length ? h('p', { class: 'hint' }, `Hiányzik: ${missing.join(', ')}`) : h('p', { class: 'hint' }, 'Minden hozzávaló megvan!')
  );
}

async function start() {
  await init('ingredients');
  const app = document.getElementById('app');

  const chips = h('div', { class: 'selected-ingredients', 'aria-live': 'polite' });
  const results = h('div', {});
  const suggestions = h('ul', { class: 'suggestions', hidden: true, id: 'ingredient-suggestions' });
  const input = h('input', {
    id: 'ingredient-input',
    type: 'search',
    placeholder: 'Kezdd el gépelni: hagyma, tojás, paradicsom…',
    autocomplete: 'off',
    'aria-controls': 'ingredient-suggestions',
  });

  function paintChips() {
    render(
      chips,
      selected.size === 0
        ? h('p', { class: 'muted' }, 'Még nem választottál alapanyagot.')
        : [...selected].map(([id, name]) =>
            h('button', { type: 'button', class: 'chip', 'aria-label': `${name} eltávolítása`, onclick: () => { selected.delete(id); paintChips(); search(); } }, name, icon('x'))
          )
    );
  }

  async function search() {
    if (selected.size === 0) {
      render(results, emptyState('Válassz ki legalább egy alapanyagot!', 'Megmutatjuk, mit főzhetsz abból, ami otthon van.'));
      return;
    }
    render(results, loading('Receptek keresése…'));
    try {
      const recipes = await api.get(`/recipes/by-ingredients${toQuery({ ids: [...selected.keys()].join(',') })}`);
      render(results, recipes.length ? [h('p', { class: 'result-count' }, `${recipes.length} recept`), recipeGrid(recipes, matchInfo)] : emptyState('Ezekből az alapanyagokból nem találtunk receptet.'));
    } catch (error) {
      render(results, errorState(error));
    }
  }

  function choose(item) {
    selected.set(item.id, item.name);
    input.value = '';
    suggestions.hidden = true;
    paintChips();
    search();
    input.focus();
  }

  let timer;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    const q = input.value.trim();
    if (q.length < 2) {
      suggestions.hidden = true;
      return;
    }
    timer = setTimeout(async () => {
      const items = (await api.get(`/ingredients${toQuery({ q, limit: 8 })}`)).filter((item) => !selected.has(item.id));
      render(suggestions, items.length ? items.map((item) => h('li', {}, h('button', { type: 'button', onclick: () => choose(item) }, item.name))) : h('li', { class: 'muted', style: 'padding: 10px' }, 'Nincs ilyen alapanyag.'));
      suggestions.hidden = false;
    }, 200);
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      suggestions.querySelector('button')?.click();
    } else if (event.key === 'Escape') {
      suggestions.hidden = true;
    }
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.ingredient-picker')) suggestions.hidden = true;
  });

  render(
    app,
    h('div', { class: 'page-header' }, h('div', {}, h('h1', {}, 'Mi van itthon?'), h('p', { class: 'muted' }, 'Add meg, milyen alapanyagaid vannak, és megmutatjuk, mit főzhetsz belőlük.'))),
    h(
      'section',
      { class: 'card stack' },
      h('div', { class: 'field ingredient-picker' }, h('label', { for: 'ingredient-input' }, 'Alapanyag hozzáadása'), input, suggestions),
      chips
    ),
    h('section', { class: 'section' }, results)
  );
  paintChips();
  search();
}

start();
