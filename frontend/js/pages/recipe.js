// Recept részletei: hozzávalók adagkalkulátorral, lépések, kedvenc, értékelés,
// bevásárlólistára tétel, hozzászólások. Szerzőnek és adminnak szerkesztés/törlés.
import { api, ApiError } from '../api.js';
import { h, render, icon, getParam, formatDate, formatQuantity, formatMinutes, DIFFICULTY_LABELS } from '../dom.js';
import { init, toast, errorState } from '../layout.js';
import { recipeImage, starsDisplay, loading, emptyState, withBusy, showFormErrors, clearFormErrors } from '../components.js';

const recipeId = Number(getParam('id'));
let user = null;
let recipe = null;

function avatar(person) {
  return h('span', { class: 'avatar', 'aria-hidden': 'true' }, (person.displayName || person.username)[0].toUpperCase());
}

function loginLink(text) {
  const next = encodeURIComponent(window.location.pathname + window.location.search);
  return h('a', { href: `/login.html?next=${next}`, class: 'btn btn-ghost' }, text);
}

// ---------- Kedvenc gomb ----------
function favoriteButton() {
  if (!user) {
    return loginLink('Jelentkezz be a mentéshez');
  }
  const button = h('button', { type: 'button', class: 'btn btn-ghost' });
  const paint = () => {
    const on = recipe.viewer.isFavorite;
    button.setAttribute('aria-pressed', String(on));
    render(button, icon('heart', on ? 'icon-heart-on' : ''), on ? 'Mentve a kedvencek közé' : 'Kedvencekhez');
    button.style.color = on ? 'var(--danger)' : '';
  };
  button.addEventListener('click', () =>
    withBusy(button, async () => {
      try {
        if (recipe.viewer.isFavorite) {
          await api.delete(`/favorites/${recipe.id}`);
          recipe.viewer.isFavorite = false;
          toast('Eltávolítva a kedvencek közül.');
        } else {
          await api.post(`/favorites/${recipe.id}`);
          recipe.viewer.isFavorite = true;
          toast('Hozzáadva a kedvencekhez.');
        }
        paint();
      } catch (error) {
        toast(error.message, 'error');
      }
    })
  );
  paint();
  return button;
}

// ---------- Szerkesztés / törlés ----------
function ownerActions() {
  if (!user || (user.id !== recipe.author.id && user.role !== 'admin')) {
    return null;
  }
  const deleteButton = h('button', { type: 'button', class: 'btn btn-danger' }, icon('trash'), 'Törlés');
  deleteButton.addEventListener('click', () => {
    if (!window.confirm(`Biztosan törlöd: „${recipe.title}”? Ez nem vonható vissza.`)) {
      return;
    }
    withBusy(deleteButton, async () => {
      try {
        await api.delete(`/recipes/${recipe.id}`);
        window.location.href = '/profile.html?deleted=1';
      } catch (error) {
        toast(error.message, 'error');
      }
    });
  });
  return [h('a', { href: `/recipe-edit.html?id=${recipe.id}`, class: 'btn btn-ghost' }, icon('edit'), 'Szerkesztés'), deleteButton];
}

// ---------- Fejrész ----------
function heroSection() {
  return h(
    'section',
    { class: 'recipe-hero' },
    h('div', { class: 'recipe-hero-image' }, recipeImage(recipe)),
    h(
      'div',
      {},
      h('div', { class: 'row' }, h('a', { href: `/recipes.html?category=${recipe.category.id}`, class: 'chip' }, recipe.category.name), starsDisplay(recipe.rating.average, recipe.rating.count)),
      h('h1', { style: 'margin-top: 12px' }, recipe.title),
      h('p', { class: 'muted', style: 'font-size: 1.08rem' }, recipe.description),
      h(
        'div',
        { class: 'author-line' },
        avatar(recipe.author),
        h('span', {}, 'Feltöltötte: ', h('a', { href: `/user.html?id=${recipe.author.id}` }, recipe.author.displayName || recipe.author.username), h('span', { class: 'muted' }, ` · ${formatDate(recipe.createdAt)}`))
      ),
      h(
        'div',
        { class: 'recipe-facts' },
        h('div', { class: 'fact' }, icon('clock'), h('strong', {}, formatMinutes(recipe.totalTimeMinutes)), h('span', {}, `előkészítés ${recipe.prepTimeMinutes} p`)),
        h('div', { class: 'fact' }, icon('servings'), h('strong', {}, `${recipe.servings} adag`), h('span', {}, 'alaprecept')),
        h('div', { class: 'fact' }, icon('chef'), h('strong', {}, DIFFICULTY_LABELS[recipe.difficulty]), h('span', {}, 'nehézség'))
      ),
      h('div', { class: 'row' }, favoriteButton(), ownerActions())
    )
  );
}

// ---------- Hozzávalók + adagkalkulátor + bevásárlólista ----------
function ingredientItems(ingredients) {
  return ingredients.map((item) =>
    h(
      'li',
      {},
      h('span', {}, item.name, item.note ? h('span', { class: 'ingredient-note' }, ` (${item.note})`) : null),
      h('span', { class: 'qty' }, item.quantity === null ? 'ízlés szerint' : `${formatQuantity(item.quantity)} ${item.unit || ''}`.trim())
    )
  );
}

function ingredientsCard() {
  let servings = recipe.servings;
  const list = h('ul', { class: 'ingredient-list' }, ingredientItems(recipe.ingredients));
  const output = h('output', { 'aria-live': 'polite' }, `${servings} adag`);

  async function change(delta) {
    const next = servings + delta;
    if (next < 1 || next > 50) {
      return;
    }
    servings = next;
    output.textContent = `${servings} adag`;
    try {
      // Az átszámolást a szerver végzi (GET /api/recipes/:id?servings=).
      const scaled = await api.get(`/recipes/${recipe.id}?servings=${servings}`);
      render(list, ingredientItems(scaled.ingredients));
    } catch (error) {
      toast(error.message, 'error');
    }
  }

  const control = h(
    'div',
    { class: 'servings-control' },
    h('button', { type: 'button', class: 'btn btn-ghost btn-icon', 'aria-label': 'Kevesebb adag', onclick: () => change(-1) }, icon('minus')),
    output,
    h('button', { type: 'button', class: 'btn btn-ghost btn-icon', 'aria-label': 'Több adag', onclick: () => change(1) }, icon('plus'))
  );

  return h(
    'aside',
    { class: 'card ingredients-card' },
    h('h2', {}, 'Hozzávalók'),
    control,
    list,
    shoppingListControl(() => servings)
  );
}

function shoppingListControl(getServings) {
  if (!user) {
    return loginLink('Bevásárlólistához jelentkezz be');
  }
  const selectElement = h('select', { id: 'list-select', 'aria-label': 'Melyik listára?' }, h('option', { value: '' }, 'Új bevásárlólista'));
  api.get('/shopping-lists').then((lists) => {
    lists.forEach((list) => selectElement.append(h('option', { value: list.id }, list.name)));
  }).catch(() => {});

  const button = h('button', { type: 'button', class: 'btn btn-secondary btn-block' }, icon('basket'), 'Bevásárlólistára');
  button.addEventListener('click', () =>
    withBusy(button, async () => {
      try {
        const listId = selectElement.value ? Number(selectElement.value) : null;
        const list = await api.post('/shopping-lists/from-recipe', { recipeId: recipe.id, servings: getServings(), listId });
        toast(`Hozzáadva: ${list.name}`);
        if (!listId) {
          selectElement.append(h('option', { value: list.id, selected: true }, list.name));
        }
      } catch (error) {
        toast(error.message, 'error');
      }
    })
  );
  return h('div', { class: 'stack' }, selectElement, button, h('a', { href: '/shopping-lists.html', class: 'hint' }, 'Listáim megnyitása →'));
}

// ---------- Elkészítés ----------
function stepsCard() {
  return h('section', { class: 'card' }, h('h2', {}, 'Elkészítés'), h('ol', { class: 'steps' }, recipe.steps.map((step) => h('li', {}, step))));
}

// ---------- Értékelés ----------
function ratingCard() {
  const card = h('section', { class: 'card', 'aria-labelledby': 'rating-title' });
  const summary = h('p', {});

  function paintSummary() {
    render(summary, starsDisplay(recipe.rating.average, recipe.rating.count));
  }

  if (!user) {
    paintSummary();
    return render(card, h('h2', { id: 'rating-title' }, 'Értékelés'), summary, loginLink('Jelentkezz be az értékeléshez'));
  }
  if (user.id === recipe.author.id) {
    paintSummary();
    return render(card, h('h2', { id: 'rating-title' }, 'Értékelés'), summary, h('p', { class: 'muted' }, 'A saját receptedet nem értékelheted.'));
  }

  const stars = h('div', { class: 'star-input', role: 'group', 'aria-label': 'Értékelés 1–5 csillaggal' });
  const removeButton = h('button', { type: 'button', class: 'btn btn-ghost btn-sm' }, 'Értékelés visszavonása');

  function paintStars() {
    render(
      stars,
      [1, 2, 3, 4, 5].map((score) =>
        h(
          'button',
          {
            type: 'button',
            class: score <= (recipe.viewer.myRating || 0) ? 'on' : '',
            'aria-label': `${score} csillag`,
            'aria-pressed': String(recipe.viewer.myRating === score),
            onclick: () => rate(score),
          },
          icon('star')
        )
      )
    );
    removeButton.hidden = !recipe.viewer.myRating;
    paintSummary();
  }

  async function rate(score) {
    try {
      const result = await api.put(`/recipes/${recipe.id}/rating`, { score });
      recipe.viewer.myRating = result.myRating;
      recipe.rating = result.rating;
      paintStars();
      toast('Köszönjük az értékelést!');
    } catch (error) {
      toast(error.message, 'error');
    }
  }

  removeButton.addEventListener('click', async () => {
    try {
      const result = await api.delete(`/recipes/${recipe.id}/rating`);
      recipe.viewer.myRating = null;
      recipe.rating = result.rating;
      paintStars();
    } catch (error) {
      toast(error.message, 'error');
    }
  });

  paintStars();
  return render(card, h('h2', { id: 'rating-title' }, 'Értékelés'), summary, h('p', { class: 'muted' }, 'Te hány csillagot adnál?'), stars, removeButton);
}

// ---------- Hozzászólások ----------
function commentsCard() {
  const list = h('div', {});
  const moreButton = h('button', { type: 'button', class: 'btn btn-ghost btn-sm', hidden: true }, 'További hozzászólások');
  const title = h('h2', { id: 'comments-title' }, 'Hozzászólások');
  let page = 1;

  function commentElement(comment) {
    const canDelete = user && (user.id === comment.author.id || user.role === 'admin');
    const element = h(
      'article',
      { class: 'comment' },
      avatar(comment.author),
      h(
        'div',
        { class: 'comment-body' },
        h('div', { class: 'comment-head' }, h('a', { href: `/user.html?id=${comment.author.id}` }, h('strong', {}, comment.author.displayName || comment.author.username)), h('span', { class: 'muted' }, formatDate(comment.createdAt))),
        h('p', {}, comment.body)
      ),
      canDelete
        ? h('button', {
            type: 'button',
            class: 'btn btn-ghost btn-icon btn-sm',
            'aria-label': 'Hozzászólás törlése',
            onclick: async () => {
              if (!window.confirm('Törlöd a hozzászólást?')) return;
              try {
                await api.delete(`/comments/${comment.id}`);
                element.remove();
                toast('Hozzászólás törölve.');
              } catch (error) {
                toast(error.message, 'error');
              }
            },
          }, icon('trash'))
        : null
    );
    return element;
  }

  async function loadPage() {
    const data = await api.get(`/recipes/${recipe.id}/comments?page=${page}&limit=10`);
    if (page === 1) {
      render(list, data.items.length ? null : h('p', { class: 'muted', id: 'no-comments' }, 'Még senki nem szólt hozzá. Legyél te az első!'));
      title.textContent = `Hozzászólások (${data.pagination.totalItems})`;
    }
    data.items.forEach((comment) => list.append(commentElement(comment)));
    moreButton.hidden = page >= data.pagination.totalPages;
  }

  moreButton.addEventListener('click', () => {
    page += 1;
    loadPage().catch((error) => toast(error.message, 'error'));
  });

  let form = loginLink('Jelentkezz be a hozzászóláshoz');
  if (user) {
    const textarea = h('textarea', { id: 'comment-body', name: 'body', required: true, minlength: 2, maxlength: 1000, placeholder: 'Megfőzted? Írd meg a tapasztalatod!' });
    const submit = h('button', { type: 'submit', class: 'btn btn-primary' }, icon('send'), 'Küldés');
    form = h(
      'form',
      { class: 'form', novalidate: true },
      h('p', { class: 'form-error', role: 'alert', hidden: true }),
      h('div', { class: 'field' }, h('label', { for: 'comment-body' }, 'Új hozzászólás'), textarea),
      h('div', {}, submit)
    );
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      clearFormErrors(form);
      withBusy(submit, async () => {
        try {
          const comment = await api.post(`/recipes/${recipe.id}/comments`, { body: textarea.value });
          document.getElementById('no-comments')?.remove();
          list.prepend(commentElement(comment));
          textarea.value = '';
          toast('Hozzászólás elküldve.');
        } catch (error) {
          if (error instanceof ApiError && error.status === 400) {
            showFormErrors(form, error);
          } else {
            toast(error.message, 'error');
          }
        }
      });
    });
  }

  loadPage().catch((error) => render(list, errorState(error)));
  return h('section', { class: 'card', 'aria-labelledby': 'comments-title' }, title, form, list, moreButton);
}

async function start() {
  user = await init('recipe');
  const app = document.getElementById('app');
  if (!recipeId) {
    render(app, emptyState('Hiányzó receptazonosító.', null, h('a', { href: '/recipes.html', class: 'btn btn-primary' }, 'Vissza a receptekhez')));
    return;
  }
  render(app, loading());

  try {
    recipe = await api.get(`/recipes/${recipeId}`);
    document.title = `${recipe.title} – ReceptTár`;
    render(
      app,
      heroSection(),
      h('div', { class: 'recipe-body' }, ingredientsCard(), h('div', { class: 'stack' }, stepsCard(), ratingCard(), commentsCard()))
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      render(app, emptyState('Ez a recept nem található.', 'Lehet, hogy a szerzője törölte.', h('a', { href: '/recipes.html', class: 'btn btn-primary' }, 'Vissza a receptekhez')));
    } else {
      render(app, errorState(error));
    }
  }
}

start();
