// Bevásárlólisták: listák a bal oldalon, a kiválasztott lista tételei jobbra.
// Mobilon egymás alatt; a tételek kipipálhatók (a boltban egy kézzel is).
import { api, ApiError } from '../api.js';
import { h, render, icon, formatQuantity, getParam } from '../dom.js';
import { init, toast, errorState } from '../layout.js';
import { requireUser } from '../auth.js';
import { loading, emptyState, withBusy, showFormErrors, clearFormErrors } from '../components.js';

let lists = [];
let activeId = Number(getParam('id')) || null;
const nav = h('div', { class: 'list-nav' });
const detail = h('section', { class: 'card' });

function paintNav() {
  render(
    nav,
    lists.map((list) =>
      h(
        'button',
        { type: 'button', 'aria-current': String(list.id === activeId), onclick: () => openList(list.id) },
        h('span', {}, h('strong', {}, list.name)),
        h('span', { class: 'muted' }, `${list.checkedCount}/${list.itemCount}`)
      )
    ),
    newListForm()
  );
}

function newListForm() {
  const input = h('input', { name: 'name', placeholder: 'Új lista neve', 'aria-label': 'Új lista neve', maxlength: 100, required: true });
  const form = h('form', { class: 'row', style: 'flex-wrap: nowrap', novalidate: true }, input, h('button', { type: 'submit', class: 'btn btn-primary btn-icon', 'aria-label': 'Lista létrehozása' }, icon('plus')));
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      const list = await api.post('/shopping-lists', { name: input.value });
      await refreshLists();
      openList(list.id);
    } catch (error) {
      toast(error.message, 'error');
    }
  });
  return form;
}

async function refreshLists() {
  lists = await api.get('/shopping-lists');
  paintNav();
}

function itemElement(list, item) {
  const checkbox = h('input', { type: 'checkbox', checked: item.isChecked });
  checkbox.addEventListener('change', async () => {
    try {
      paintDetail(await api.patch(`/shopping-lists/${list.id}/items/${item.id}`, { isChecked: checkbox.checked }));
      refreshLists();
    } catch (error) {
      checkbox.checked = !checkbox.checked;
      toast(error.message, 'error');
    }
  });
  const quantity = item.quantity !== null ? `${formatQuantity(item.quantity)} ${item.unit || ''}`.trim() : '';
  return h(
    'li',
    { class: `shopping-item${item.isChecked ? ' checked' : ''}` },
    h('label', {}, checkbox, h('span', { class: 'item-text' }, quantity ? h('span', { class: 'item-qty' }, quantity) : null, item.name)),
    h('button', {
      type: 'button',
      class: 'btn btn-ghost btn-icon btn-sm',
      'aria-label': `${item.name} törlése`,
      onclick: async () => {
        try {
          await api.delete(`/shopping-lists/${list.id}/items/${item.id}`);
          openList(list.id);
          refreshLists();
        } catch (error) {
          toast(error.message, 'error');
        }
      },
    }, icon('trash'))
  );
}

function addItemForm(list) {
  const submit = h('button', { type: 'submit', class: 'btn btn-secondary' }, icon('plus'), 'Hozzáad');
  const form = h(
    'form',
    { class: 'add-item-form', novalidate: true },
    h('div', { class: 'field field-name' }, h('label', { class: 'visually-hidden', for: 'item-name' }, 'Tétel'), h('input', { id: 'item-name', name: 'name', placeholder: 'Tétel (pl. kenyér)', required: true, maxlength: 100 })),
    h('div', { class: 'field' }, h('label', { class: 'visually-hidden', for: 'item-qty' }, 'Mennyiség'), h('input', { id: 'item-qty', name: 'quantity', type: 'number', min: 0, step: 'any', placeholder: 'menny.' })),
    h('div', { class: 'field' }, h('label', { class: 'visually-hidden', for: 'item-unit' }, 'Egység'), h('input', { id: 'item-unit', name: 'unit', placeholder: 'egység', maxlength: 20 })),
    submit,
    h('p', { class: 'form-error', role: 'alert', hidden: true, style: 'grid-column: 1 / -1' })
  );
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearFormErrors(form);
    const quantityText = form.elements.quantity.value.trim();
    const body = { name: form.elements.name.value, quantity: quantityText === '' ? null : Number(quantityText), unit: form.elements.unit.value.trim() || null };
    withBusy(submit, async () => {
      try {
        paintDetail(await api.post(`/shopping-lists/${list.id}/items`, body));
        refreshLists();
        form.elements.name.focus();
      } catch (error) {
        if (error instanceof ApiError && error.status === 400) showFormErrors(form, error);
        else toast(error.message, 'error');
      }
    });
  });
  return form;
}

function paintDetail(list) {
  const done = list.items.filter((item) => item.isChecked).length;
  const percent = list.items.length ? Math.round((done / list.items.length) * 100) : 0;

  render(
    detail,
    h(
      'div',
      { class: 'section-header' },
      h('h2', {}, list.name),
      h(
        'div',
        { class: 'row' },
        done > 0
          ? h('button', {
              type: 'button',
              class: 'btn btn-ghost btn-sm',
              onclick: async () => {
                paintDetail(await api.delete(`/shopping-lists/${list.id}/items/checked`).then(() => api.get(`/shopping-lists/${list.id}`)));
                refreshLists();
              },
            }, 'Kipipáltak törlése')
          : null,
        h('button', {
          type: 'button',
          class: 'btn btn-danger btn-sm',
          onclick: async () => {
            if (!window.confirm(`Törlöd a(z) „${list.name}” listát?`)) return;
            await api.delete(`/shopping-lists/${list.id}`);
            activeId = null;
            await refreshLists();
            showDefault();
          },
        }, icon('trash'), 'Lista törlése')
      )
    ),
    h('p', { class: 'muted', style: 'margin: 0' }, `${done} / ${list.items.length} tétel kész`),
    h('div', { class: 'progress', 'aria-hidden': 'true' }, h('span', { style: `width: ${percent}%` })),
    list.items.length ? h('ul', { class: 'shopping-items' }, list.items.map((item) => itemElement(list, item))) : h('p', { class: 'muted' }, 'A lista üres.'),
    addItemForm(list)
  );
}

async function openList(id) {
  activeId = id;
  paintNav();
  history.replaceState(null, '', `/shopping-lists.html?id=${id}`);
  render(detail, loading());
  try {
    paintDetail(await api.get(`/shopping-lists/${id}`));
  } catch (error) {
    render(detail, errorState(error));
  }
}

function showDefault() {
  if (lists.length) {
    openList(lists[0].id);
  } else {
    render(detail, emptyState('Még nincs bevásárlólistád.', 'Egy recept oldalán a „Bevásárlólistára” gombbal készíthetsz egyet, vagy hozz létre üres listát.', h('a', { href: '/recipes.html', class: 'btn btn-primary' }, 'Receptek böngészése')));
  }
}

async function start() {
  await init('shopping');
  await requireUser();
  const app = document.getElementById('app');
  render(app, loading());
  try {
    await refreshLists();
    render(
      app,
      h('div', { class: 'page-header' }, h('div', {}, h('h1', {}, 'Bevásárlólisták'), h('p', { class: 'muted' }, 'Pipáld ki, amit már a kosárba tettél.'))),
      h('div', { class: 'lists-layout' }, nav, detail)
    );
    if (activeId && lists.some((list) => list.id === activeId)) openList(activeId);
    else showDefault();
  } catch (error) {
    render(app, errorState(error));
  }
}

start();
