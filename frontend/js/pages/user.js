// Más felhasználó nyilvános profilja és receptjei.
import { api, ApiError, toQuery } from '../api.js';
import { h, render, getParam, formatDate } from '../dom.js';
import { init, errorState } from '../layout.js';
import { recipeGrid, loading, emptyState, pagination } from '../components.js';

async function start() {
  await init('user');
  const app = document.getElementById('app');
  const id = Number(getParam('id'));
  render(app, loading());

  try {
    const profile = await api.get(`/users/${id}`);
    document.title = `${profile.displayName || profile.username} – RecipeHub`;
    const recipes = h('div', {});

    async function load(page = 1) {
      const data = await api.get(`/recipes${toQuery({ author: id, page, limit: 9 })}`);
      render(recipes, data.items.length ? [recipeGrid(data.items), pagination(data.pagination, load)] : emptyState('Még nincs feltöltött receptje.'));
    }

    render(
      app,
      h(
        'div',
        { class: 'profile-head' },
        h('span', { class: 'avatar avatar-lg', 'aria-hidden': 'true' }, (profile.displayName || profile.username)[0].toUpperCase()),
        h('div', {}, h('h1', {}, profile.displayName || profile.username), h('p', { class: 'muted' }, `@${profile.username} · ${profile.recipeCount} recept · tag ${formatDate(profile.createdAt)} óta`))
      ),
      profile.bio ? h('p', { class: 'card' }, profile.bio) : null,
      h('section', { class: 'section' }, h('h2', {}, 'Receptjei'), recipes)
    );
    await load();
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
      render(app, emptyState('Ez a felhasználó nem található.'));
    } else {
      render(app, errorState(error));
    }
  }
}

start();
