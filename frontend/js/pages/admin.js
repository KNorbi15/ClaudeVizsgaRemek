// Adminisztrációs felület: felhasználók letiltása, kategóriák kezelése.
// A receptek és hozzászólások moderálása közvetlenül a recept oldalán történik
// (adminnak ott megjelenik a szerkesztés/törlés gomb).
import { api, ApiError } from '../api.js';
import { h, render, icon, formatDate } from '../dom.js';
import { init, toast, errorState } from '../layout.js';
import { requireUser } from '../auth.js';
import { loading, emptyState, withBusy, showFormErrors, clearFormErrors } from '../components.js';

let me = null;

async function usersPanel() {
  const users = await api.get('/admin/users');
  const rows = users.map((user) => {
    const status = h('span', { class: `chip ${user.isActive ? 'chip-green' : 'chip-gray'}` }, user.isActive ? 'Aktív' : 'Letiltva');
    const toggle = h('button', { type: 'button', class: `btn btn-sm ${user.isActive ? 'btn-danger' : 'btn-ghost'}`, disabled: user.id === me.id }, user.isActive ? 'Letiltás' : 'Engedélyezés');
    toggle.addEventListener('click', () =>
      withBusy(toggle, async () => {
        try {
          const updated = await api.patch(`/admin/users/${user.id}`, { isActive: !user.isActive });
          user.isActive = updated.isActive;
          status.className = `chip ${user.isActive ? 'chip-green' : 'chip-gray'}`;
          status.textContent = user.isActive ? 'Aktív' : 'Letiltva';
          toggle.textContent = user.isActive ? 'Letiltás' : 'Engedélyezés';
          toggle.className = `btn btn-sm ${user.isActive ? 'btn-danger' : 'btn-ghost'}`;
          toast(user.isActive ? 'Felhasználó engedélyezve.' : 'Felhasználó letiltva, a munkamenetei megszűntek.');
        } catch (error) {
          toast(error.message, 'error');
        }
      })
    );
    return h(
      'tr',
      {},
      h('td', {}, h('a', { href: `/user.html?id=${user.id}` }, h('strong', {}, user.username)), h('br'), h('span', { class: 'muted' }, user.email)),
      h('td', {}, user.role === 'admin' ? 'adminisztrátor' : 'felhasználó'),
      h('td', {}, String(user.recipeCount)),
      h('td', {}, formatDate(user.createdAt)),
      h('td', {}, status),
      h('td', {}, toggle)
    );
  });
  return h(
    'div',
    { class: 'table-wrap' },
    h('table', {}, h('thead', {}, h('tr', {}, ['Felhasználó', 'Szerep', 'Receptek', 'Regisztrált', 'Állapot', ''].map((t) => h('th', { scope: 'col' }, t)))), h('tbody', {}, rows))
  );
}

async function categoriesPanel() {
  const container = h('div', { class: 'stack' });

  async function paint() {
    const categories = await api.get('/categories');
    const list = h(
      'div',
      { class: 'table-wrap' },
      h(
        'table',
        {},
        h('thead', {}, h('tr', {}, ['Név', 'Azonosító (webcímben)', 'Receptek', ''].map((t) => h('th', { scope: 'col' }, t)))),
        h(
          'tbody',
          {},
          categories.map((category) =>
            h(
              'tr',
              {},
              h('td', {}, category.name),
              h('td', {}, h('code', {}, category.slug)),
              h('td', {}, String(category.recipeCount)),
              h('td', {}, h('button', {
                type: 'button',
                class: 'btn btn-danger btn-sm',
                disabled: category.recipeCount > 0,
                title: category.recipeCount > 0 ? 'Csak üres kategória törölhető' : null,
                onclick: async () => {
                  if (!window.confirm(`Törlöd a(z) „${category.name}” kategóriát?`)) return;
                  try {
                    await api.delete(`/categories/${category.id}`);
                    toast('Kategória törölve.');
                    paint();
                  } catch (error) {
                    toast(error.message, 'error');
                  }
                },
              }, icon('trash'), 'Törlés'))
            )
          )
        )
      )
    );

    const submit = h('button', { type: 'submit', class: 'btn btn-primary' }, icon('plus'), 'Kategória hozzáadása');
    const form = h(
      'form',
      { class: 'form card', novalidate: true },
      h('h3', {}, 'Új kategória'),
      h('p', { class: 'form-error', role: 'alert', hidden: true }),
      h('div', { class: 'form-grid' },
        h('div', { class: 'field' }, h('label', { for: 'cat-name' }, 'Név'), h('input', { id: 'cat-name', name: 'name', required: true, maxlength: 50 })),
        h('div', { class: 'field' }, h('label', { for: 'cat-slug' }, 'Azonosító a webcímben (ékezet nélkül, pl. foetel)'), h('input', { id: 'cat-slug', name: 'slug', required: true, maxlength: 60, placeholder: 'pl. reggeli' }))),
      h('div', {}, submit)
    );
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      clearFormErrors(form);
      withBusy(submit, async () => {
        try {
          await api.post('/categories', { name: form.elements.name.value, slug: form.elements.slug.value });
          toast('Kategória létrehozva.');
          paint();
        } catch (error) {
          if (error instanceof ApiError) showFormErrors(form, error);
        }
      });
    });
    render(container, list, form);
  }

  await paint();
  return container;
}

async function start() {
  await init('admin');
  me = await requireUser();
  const app = document.getElementById('app');
  if (me.role !== 'admin') {
    render(app, emptyState('Ehhez az oldalhoz adminisztrátori jog kell.', null, h('a', { href: '/', class: 'btn btn-primary' }, 'Vissza a főoldalra')));
    return;
  }

  const panel = h('div', {});
  const tabs = [
    ['users', 'Felhasználók', usersPanel],
    ['categories', 'Kategóriák', categoriesPanel],
  ];
  const tabButtons = tabs.map(([key, label, loader]) =>
    h('button', {
      type: 'button',
      class: 'tab',
      role: 'tab',
      id: `tab-${key}`,
      'aria-selected': 'false',
      onclick: async (event) => {
        tabButtons.forEach((button) => button.setAttribute('aria-selected', String(button === event.currentTarget)));
        render(panel, loading());
        try {
          render(panel, await loader());
        } catch (error) {
          render(panel, errorState(error));
        }
      },
    }, label)
  );

  render(
    app,
    h('div', { class: 'page-header' }, h('div', {}, h('h1', {}, 'Adminisztráció'), h('p', { class: 'muted' }, 'Receptet és hozzászólást a recept oldalán tudsz moderálni.'))),
    h('div', { class: 'tabs', role: 'tablist' }, tabButtons),
    h('div', { class: 'card', style: 'margin-top: 16px', role: 'tabpanel' }, panel)
  );
  tabButtons[0].click();
}

start();
