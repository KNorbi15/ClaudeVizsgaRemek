// Újrafelhasználható felületi elemek (receptkártya, csillagok, lapozó, üres állapot, űrlaphibák).
import { h, icon, formatMinutes, DIFFICULTY_LABELS } from './dom.js';

// Kép nélküli receptnél a kategória illusztrációja látszik (a kategória neve → a kép fájlneve).
const CATEGORY_IMAGES = { Leves: 'leves', Főétel: 'foetel', Főzelék: 'fozelek', Tészta: 'teszta', Saláta: 'salata', Desszert: 'desszert' };

export function recipeImageUrl(recipe) {
  if (recipe.imageUrl) {
    return recipe.imageUrl;
  }
  return `/assets/img/${CATEGORY_IMAGES[recipe.category?.name] || 'default'}.svg`;
}

export function recipeImage(recipe, className = '') {
  const img = h('img', { src: recipeImageUrl(recipe), alt: recipe.title, class: className, loading: 'lazy' });
  // Ha a megadott külső kép nem tölthető be, a kategória illusztrációja jelenik meg.
  img.addEventListener('error', () => {
    img.src = '/assets/img/default.svg';
  }, { once: true });
  return img;
}

export function starsDisplay(average, count) {
  if (!count) {
    return h('span', { class: 'rating rating-empty' }, icon('star'), 'Még nincs értékelés');
  }
  return h(
    'span',
    { class: 'rating', 'aria-label': `${String(average).replace('.', ',')} csillag, ${count} értékelés` },
    icon('star', 'icon-filled'),
    h('strong', {}, String(average).replace('.', ',')),
    h('span', { class: 'muted' }, `(${count})`)
  );
}

export function recipeCard(recipe, extra = null) {
  return h(
    'article',
    { class: 'recipe-card' },
    h(
      'a',
      { href: `/recipe.html?id=${recipe.id}`, class: 'recipe-card-link' },
      h('div', { class: 'recipe-card-media' }, recipeImage(recipe), h('span', { class: 'chip chip-on-image' }, recipe.category.name)),
      h(
        'div',
        { class: 'recipe-card-body' },
        h('h3', { class: 'recipe-card-title' }, recipe.title),
        h('p', { class: 'recipe-card-text' }, recipe.description),
        h(
          'div',
          { class: 'recipe-meta' },
          h('span', {}, icon('clock'), formatMinutes(recipe.totalTimeMinutes)),
          h('span', {}, icon('chef'), DIFFICULTY_LABELS[recipe.difficulty]),
          starsDisplay(recipe.rating.average, recipe.rating.count)
        )
      )
    ),
    // A kártya alján opcionális kiegészítő tartalom (pl. gomb, egyezési adatok) – a linken kívül,
    // mert gomb nem lehet egy link belsejében.
    extra ? h('div', { class: 'recipe-card-extra' }, extra) : null
  );
}

export function recipeGrid(recipes, extraFor = () => null) {
  return h('div', { class: 'recipe-grid' }, recipes.map((recipe) => recipeCard(recipe, extraFor(recipe))));
}

export function emptyState(title, text, action = null) {
  return h('div', { class: 'empty-state' }, h('p', { class: 'empty-title' }, title), text ? h('p', { class: 'muted' }, text) : null, action);
}

export function loading(text = 'Betöltés…') {
  return h('div', { class: 'loading', role: 'status' }, h('span', { class: 'spinner', 'aria-hidden': 'true' }), text);
}

export function pagination({ page, totalPages }, onChange) {
  if (totalPages <= 1) {
    return null;
  }
  return h(
    'nav',
    { class: 'pagination', 'aria-label': 'Lapozás' },
    h('button', { class: 'btn btn-ghost btn-sm', type: 'button', disabled: page <= 1, onclick: () => onChange(page - 1) }, '‹ Előző'),
    h('span', { class: 'pagination-info' }, `${page} / ${totalPages}`),
    h('button', { class: 'btn btn-ghost btn-sm', type: 'button', disabled: page >= totalPages, onclick: () => onChange(page + 1) }, 'Következő ›')
  );
}

// A szerver mezőnkénti validációs hibáinak megjelenítése az űrlapon.
// A mezőnevek (pl. "ingredients[0].name") alapján a data-field attribútumú elemhez írjuk ki.
export function showFormErrors(form, error) {
  clearFormErrors(form);
  const summary = form.querySelector('.form-error');
  const unmatched = [];

  for (const detail of error.details || []) {
    const field = form.querySelector(`[data-field="${CSS.escape(detail.field)}"]`) || form.querySelector(`[name="${CSS.escape(detail.field)}"]`);
    if (field) {
      field.setAttribute('aria-invalid', 'true');
      const message = h('p', { class: 'field-error' }, detail.message);
      (field.closest('.field') || field.parentElement).append(message);
    } else {
      unmatched.push(detail.message);
    }
  }
  if (summary) {
    summary.textContent = [error.message, ...unmatched].join(' ');
    summary.hidden = false;
  }
  form.querySelector('[aria-invalid="true"]')?.focus();
}

export function clearFormErrors(form) {
  form.querySelectorAll('.field-error').forEach((element) => element.remove());
  form.querySelectorAll('[aria-invalid]').forEach((element) => element.removeAttribute('aria-invalid'));
  const summary = form.querySelector('.form-error');
  if (summary) {
    summary.hidden = true;
    summary.textContent = '';
  }
}

// Gomb tiltása a kérés idejére (dupla kattintás ellen).
export async function withBusy(button, action) {
  button.disabled = true;
  button.setAttribute('aria-busy', 'true');
  try {
    return await action();
  } finally {
    button.disabled = false;
    button.removeAttribute('aria-busy');
  }
}

export function formData(form) {
  return Object.fromEntries(new FormData(form).entries());
}
