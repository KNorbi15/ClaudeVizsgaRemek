// Bevásárlólista: minden felhasználónak egy listája van.
// A tételek kipipálhatók (a boltban egy kézzel is), a kipipáltak a lista végére kerülnek.
import { api, ApiError } from '../api.js';
import { h, render, icon, formatQuantity } from '../dom.js';
import { init, toast, errorState } from '../layout.js';
import { requireUser } from '../auth.js';
import { loading, emptyState, withBusy, showFormErrors, clearFormErrors } from '../components.js';

const detail = h('section', { class: 'card' });

function itemElement(item) {
  const checkbox = h('input', { type: 'checkbox', checked: item.isChecked });
  checkbox.addEventListener('change', async () => {
    try {
      paint(await api.patch(`/shopping-list/items/${item.id}`, { isChecked: checkbox.checked }));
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
          await api.delete(`/shopping-list/items/${item.id}`);
          paint(await api.get('/shopping-list'));
        } catch (error) {
          toast(error.message, 'error');
        }
      },
    }, icon('trash'))
  );
}

function addItemForm() {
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
        paint(await api.post('/shopping-list/items', body));
        document.getElementById('item-name').focus();
      } catch (error) {
        if (error instanceof ApiError && error.status === 400) showFormErrors(form, error);
        else toast(error.message, 'error');
      }
    });
  });
  return form;
}

// A lista kirajzolása a szervertől kapott tételekből.
function paint(items) {
  const done = items.filter((item) => item.isChecked).length;
  const percent = items.length ? Math.round((done / items.length) * 100) : 0;

  render(
    detail,
    h(
      'div',
      { class: 'section-header' },
      h('h2', {}, 'Tételek'),
      done > 0
        ? h('button', {
            type: 'button',
            class: 'btn btn-ghost btn-sm',
            onclick: async () => {
              try {
                paint(await api.delete('/shopping-list/items/checked'));
              } catch (error) {
                toast(error.message, 'error');
              }
            },
          }, icon('trash'), 'Kipipáltak törlése')
        : null
    ),
    items.length
      ? [
          h('p', { class: 'muted', style: 'margin: 0' }, `${done} / ${items.length} tétel kész`),
          h('div', { class: 'progress', 'aria-hidden': 'true' }, h('span', { style: `width: ${percent}%` })),
          h('ul', { class: 'shopping-items' }, items.map(itemElement)),
        ]
      : emptyState('A bevásárlólistád üres.', 'Egy recept oldalán a „Bevásárlólistára” gombbal teheted fel a hozzávalókat, vagy írj be saját tételt alább.', h('a', { href: '/recipes.html', class: 'btn btn-primary' }, 'Receptek böngészése')),
    addItemForm()
  );
}

async function start() {
  await init('shopping');
  await requireUser();
  const app = document.getElementById('app');
  render(app, loading());
  try {
    const items = await api.get('/shopping-list');
    render(
      app,
      h('div', { class: 'page-header' }, h('div', {}, h('h1', {}, 'Bevásárlólista'), h('p', { class: 'muted' }, 'Pipáld ki, amit már a kosárba tettél.'))),
      h('div', { class: 'shopping-layout' }, detail)
    );
    paint(items);
  } catch (error) {
    render(app, errorState(error));
  }
}

start();
