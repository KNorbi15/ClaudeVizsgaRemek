// Saját profil: adatok szerkesztése, jelszócsere, saját receptek.
import { api, ApiError, toQuery } from '../api.js';
import { h, render, icon, getParam, formatDate } from '../dom.js';
import { init, toast, errorState } from '../layout.js';
import { requireUser } from '../auth.js';
import { recipeGrid, loading, emptyState, pagination, withBusy, showFormErrors, clearFormErrors, formData } from '../components.js';

function input(id, label, attributes = {}) {
  return h('div', { class: 'field' }, h('label', { for: id }, label), h('input', { id, name: id, ...attributes }));
}

function profileForm(profile, onSaved) {
  const submit = h('button', { type: 'submit', class: 'btn btn-primary' }, 'Mentés');
  const form = h(
    'form',
    { class: 'form card', novalidate: true },
    h('h2', {}, 'Profil adatai'),
    h('p', { class: 'form-error', role: 'alert', hidden: true }),
    input('displayName', 'Megjelenített név', { value: profile.displayName || '', maxlength: 100 }),
    h('div', { class: 'field' }, h('label', { for: 'bio' }, 'Bemutatkozás'), h('textarea', { id: 'bio', name: 'bio', maxlength: 500 }, profile.bio || '')),
    input('avatarUrl', 'Profilkép webcíme', { type: 'url', value: profile.avatarUrl || '', placeholder: 'https://…' }),
    h('div', {}, submit)
  );
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearFormErrors(form);
    withBusy(submit, async () => {
      try {
        onSaved(await api.put('/users/me', formData(form)));
        toast('Profil elmentve.');
      } catch (error) {
        if (error instanceof ApiError && error.status === 400) showFormErrors(form, error);
        else toast(error.message, 'error');
      }
    });
  });
  return form;
}

function passwordForm() {
  const submit = h('button', { type: 'submit', class: 'btn btn-ghost' }, 'Jelszó módosítása');
  const form = h(
    'form',
    { class: 'form card', novalidate: true },
    h('h2', {}, 'Jelszócsere'),
    h('p', { class: 'form-error', role: 'alert', hidden: true }),
    input('currentPassword', 'Jelenlegi jelszó', { type: 'password', autocomplete: 'current-password', required: true }),
    input('newPassword', 'Új jelszó', { type: 'password', autocomplete: 'new-password', required: true, minlength: 8 }),
    h('p', { class: 'hint' }, 'A jelszócsere után a többi eszközödön ki leszel jelentkeztetve.'),
    h('div', {}, submit)
  );
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearFormErrors(form);
    withBusy(submit, async () => {
      try {
        await api.put('/users/me/password', formData(form));
        form.reset();
        toast('A jelszavad megváltozott.');
      } catch (error) {
        if (error instanceof ApiError && error.status === 400) showFormErrors(form, error);
        else toast(error.message, 'error');
      }
    });
  });
  return form;
}

async function start() {
  await init('profile');
  const user = await requireUser();
  const app = document.getElementById('app');
  render(app, loading());

  if (getParam('welcome')) toast('Sikeres regisztráció, üdv a ReceptTáron!');
  if (getParam('deleted')) toast('A recept törölve.');

  try {
    let profile = await api.get('/users/me');
    const head = h('div', { class: 'profile-head' });
    const paintHead = () =>
      render(
        head,
        h('span', { class: 'avatar avatar-lg', 'aria-hidden': 'true' }, (profile.displayName || profile.username)[0].toUpperCase()),
        h(
          'div',
          {},
          h('h1', {}, profile.displayName || profile.username),
          h('p', { class: 'muted' }, `@${profile.username} · ${profile.email} · tag ${formatDate(profile.createdAt)} óta`),
          profile.role === 'admin' ? h('span', { class: 'chip chip-green' }, icon('shield'), 'Adminisztrátor') : null
        )
      );
    paintHead();

    const myRecipes = h('div', {});
    async function loadRecipes(page = 1) {
      render(myRecipes, loading());
      const data = await api.get(`/recipes${toQuery({ author: user.id, page, limit: 6 })}`);
      render(
        myRecipes,
        data.items.length
          ? [recipeGrid(data.items), pagination(data.pagination, loadRecipes)]
          : emptyState('Még nem töltöttél fel receptet.', 'Oszd meg a család kedvencét!', h('a', { href: '/recipe-edit.html', class: 'btn btn-primary' }, icon('plus'), 'Új recept'))
      );
    }

    render(
      app,
      head,
      h(
        'section',
        { class: 'section' },
        h('div', { class: 'section-header' }, h('h2', {}, 'Saját receptjeim'), h('a', { href: '/recipe-edit.html', class: 'btn btn-primary btn-sm' }, icon('plus'), 'Új recept')),
        myRecipes
      ),
      h(
        'div',
        { class: 'profile-grid' },
        profileForm(profile, (updated) => {
          profile = { ...profile, ...updated };
          paintHead();
        }),
        passwordForm()
      )
    );
    await loadRecipes();
  } catch (error) {
    render(app, errorState(error));
  }
}

start();
