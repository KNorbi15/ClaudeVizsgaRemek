// Kedvenc receptek. A kártyán egy gombbal el is lehet távolítani.
import { api } from '../api.js';
import { h, render, icon } from '../dom.js';
import { init, toast, errorState } from '../layout.js';
import { requireUser } from '../auth.js';
import { recipeGrid, loading, emptyState, pagination } from '../components.js';

async function start() {
  await init('favorites');
  await requireUser();
  const app = document.getElementById('app');
  const results = h('div', {});
  render(app, h('div', { class: 'page-header' }, h('div', {}, h('h1', {}, 'Kedvenceim'), h('p', { class: 'muted' }, 'Az általad elmentett receptek.'))), results);

  async function load(page = 1) {
    render(results, loading());
    try {
      const data = await api.get(`/favorites?page=${page}&limit=12`);
      if (!data.items.length) {
        render(results, emptyState('Még nincs kedvenc recepted.', 'A receptek oldalán a szív gombbal mentheted el őket.', h('a', { href: '/recipes.html', class: 'btn btn-primary' }, 'Receptek böngészése')));
        return;
      }
      const removeButton = (recipe) =>
        h('button', {
          type: 'button',
          class: 'btn btn-ghost btn-sm',
          onclick: async () => {
            try {
              await api.delete(`/favorites/${recipe.id}`);
              toast('Eltávolítva a kedvencek közül.');
              load(page);
            } catch (error) {
              toast(error.message, 'error');
            }
          },
        }, icon('heart', 'icon-heart-on'), 'Eltávolítás');
      render(results, recipeGrid(data.items, removeButton), pagination(data.pagination, load));
    } catch (error) {
      render(results, errorState(error));
    }
  }

  load();
}

start();
