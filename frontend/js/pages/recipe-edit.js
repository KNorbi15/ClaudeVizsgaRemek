// Új recept feltöltése (recipe-edit.html) vagy meglévő szerkesztése (recipe-edit.html?id=5).
// Hozzávalókat és lépéseket dinamikusan lehet hozzáadni / törölni.
import { api, ApiError } from '../api.js';
import { h, render, icon, getParam } from '../dom.js';
import { init, toast, errorState } from '../layout.js';
import { requireUser } from '../auth.js';
import { loading, withBusy, showFormErrors, clearFormErrors } from '../components.js';

const editId = Number(getParam('id')) || null;

const EMPTY_RECIPE = {
  title: '',
  description: '',
  categoryId: '',
  prepTimeMinutes: 15,
  cookTimeMinutes: 30,
  servings: 4,
  difficulty: 'easy',
  imageUrl: '',
  steps: [''],
  ingredients: [{ name: '', quantity: '', unit: '', note: '' }],
};

function field(label, input, hint = null) {
  return h('div', { class: 'field' }, h('label', { for: input.id }, label), input, hint ? h('p', { class: 'hint' }, hint) : null);
}

function ingredientRow(ingredient, index, datalistId) {
  const row = h(
    'div',
    { class: 'dynamic-row ingredient-row' },
    h('div', { class: 'field field-name' }, h('label', { class: 'visually-hidden', for: `ing-name-${index}` }, 'Hozzávaló neve'),
      h('input', { id: `ing-name-${index}`, class: 'ing-name', placeholder: 'pl. liszt', value: ingredient.name, list: datalistId, required: true, dataset: { field: `ingredients[${index}].name` } })),
    h('div', { class: 'field' }, h('label', { class: 'visually-hidden', for: `ing-qty-${index}` }, 'Mennyiség'),
      h('input', { id: `ing-qty-${index}`, class: 'ing-qty', type: 'number', min: '0', step: 'any', placeholder: 'menny.', value: ingredient.quantity ?? '', dataset: { field: `ingredients[${index}].quantity` } })),
    h('div', { class: 'field' }, h('label', { class: 'visually-hidden', for: `ing-unit-${index}` }, 'Mértékegység'),
      h('input', { id: `ing-unit-${index}`, class: 'ing-unit', placeholder: 'g, db, ek', value: ingredient.unit ?? '', maxlength: 20 })),
    h('div', { class: 'field field-note' }, h('label', { class: 'visually-hidden', for: `ing-note-${index}` }, 'Megjegyzés'),
      h('input', { id: `ing-note-${index}`, class: 'ing-note', placeholder: 'megjegyzés (opcionális)', value: ingredient.note ?? '', maxlength: 100 })),
    h('button', { type: 'button', class: 'btn btn-ghost btn-icon', 'aria-label': 'Hozzávaló törlése', onclick: () => row.remove() }, icon('trash'))
  );
  return row;
}

function stepRow(step, index) {
  const row = h(
    'div',
    { class: 'step-row' },
    h('span', { class: 'step-number', 'aria-hidden': 'true' }, '•'),
    h('div', { class: 'field' }, h('label', { class: 'visually-hidden', for: `step-${index}` }, 'Lépés'),
      h('textarea', { id: `step-${index}`, class: 'step-text', rows: 2, placeholder: 'Mit kell csinálni ebben a lépésben?', required: true, dataset: { field: `steps[${index}]` } }, step)),
    h('button', { type: 'button', class: 'btn btn-ghost btn-icon', 'aria-label': 'Lépés törlése', onclick: () => row.remove() }, icon('trash'))
  );
  return row;
}

// Az űrlap tartalmából az API által várt objektum.
function collect(form) {
  const value = (name) => form.elements[name].value.trim();
  const numberOrNull = (text) => (text.trim() === '' ? null : Number(text));
  return {
    title: value('title'),
    description: value('description'),
    categoryId: Number(value('categoryId')) || null,
    prepTimeMinutes: Number(value('prepTimeMinutes')),
    cookTimeMinutes: Number(value('cookTimeMinutes')),
    servings: Number(value('servings')),
    difficulty: value('difficulty'),
    imageUrl: value('imageUrl') || null,
    steps: [...form.querySelectorAll('.step-text')].map((el) => el.value.trim()).filter(Boolean),
    ingredients: [...form.querySelectorAll('.ingredient-row')]
      .map((row) => ({
        name: row.querySelector('.ing-name').value.trim(),
        quantity: numberOrNull(row.querySelector('.ing-qty').value),
        unit: row.querySelector('.ing-unit').value.trim() || null,
        note: row.querySelector('.ing-note').value.trim() || null,
      }))
      .filter((item) => item.name !== ''),
  };
}

function buildForm(recipe, categories) {
  let counter = 0;
  const nextIndex = () => counter++;
  const datalist = h('datalist', { id: 'ingredient-options' });

  // Alapanyag-javaslatok a meglévő törzsadatokból (a böngésző automatikus kiegészítése).
  api.get('/ingredients?limit=50').then((items) => items.forEach((item) => datalist.append(h('option', { value: item.name })))).catch(() => {});

  const ingredientList = h('div', { class: 'stack' }, recipe.ingredients.map((item) => ingredientRow(item, nextIndex(), 'ingredient-options')));
  const stepList = h('div', { class: 'stack' }, recipe.steps.map((step) => stepRow(step, nextIndex())));
  const submit = h('button', { type: 'submit', class: 'btn btn-primary' }, icon('check'), editId ? 'Módosítások mentése' : 'Recept közzététele');

  const form = h(
    'form',
    { class: 'form', novalidate: true },
    h('p', { class: 'form-error', role: 'alert', hidden: true }),
    h(
      'section',
      { class: 'card form' },
      h('h2', {}, 'Alapadatok'),
      field('Recept neve', h('input', { id: 'title', name: 'title', value: recipe.title, required: true, maxlength: 150 })),
      field('Rövid leírás', h('textarea', { id: 'description', name: 'description', required: true, maxlength: 1000 }, recipe.description), 'Pár mondat arról, miért szereted ezt az ételt.'),
      h(
        'div',
        { class: 'form-grid' },
        field('Kategória', h('select', { id: 'categoryId', name: 'categoryId', required: true },
          h('option', { value: '' }, 'Válassz…'),
          categories.map((c) => h('option', { value: c.id, selected: c.id === recipe.categoryId }, c.name)))),
        field('Nehézség', h('select', { id: 'difficulty', name: 'difficulty' },
          [['easy', 'Könnyű'], ['medium', 'Közepes'], ['hard', 'Nehéz']].map(([key, label]) => h('option', { value: key, selected: key === recipe.difficulty }, label)))),
        field('Adag', h('input', { id: 'servings', name: 'servings', type: 'number', min: 1, max: 50, value: recipe.servings, required: true })),
        field('Előkészítés (perc)', h('input', { id: 'prepTimeMinutes', name: 'prepTimeMinutes', type: 'number', min: 0, max: 1440, value: recipe.prepTimeMinutes })),
        field('Főzés/sütés (perc)', h('input', { id: 'cookTimeMinutes', name: 'cookTimeMinutes', type: 'number', min: 0, max: 1440, value: recipe.cookTimeMinutes }))
      ),
      field('Kép URL (opcionális)', h('input', { id: 'imageUrl', name: 'imageUrl', type: 'text', inputmode: 'url', value: recipe.imageUrl || '', placeholder: 'https://…' }), 'Ha üresen hagyod, a kategória illusztrációja jelenik meg.')
    ),
    h(
      'section',
      { class: 'card form' },
      h('h2', {}, 'Hozzávalók'),
      h('p', { class: 'hint', 'data-field': 'ingredients' }, 'A mennyiséget hagyd üresen, ha „ízlés szerint”.'),
      ingredientList,
      datalist,
      h('div', {}, h('button', { type: 'button', class: 'btn btn-ghost btn-sm', onclick: () => ingredientList.append(ingredientRow({ name: '' }, nextIndex(), 'ingredient-options')) }, icon('plus'), 'Hozzávaló'))
    ),
    h(
      'section',
      { class: 'card form' },
      h('h2', {}, 'Elkészítés lépései'),
      h('p', { class: 'hint', 'data-field': 'steps' }, 'Minden lépés külön mezőbe kerüljön.'),
      stepList,
      h('div', {}, h('button', { type: 'button', class: 'btn btn-ghost btn-sm', onclick: () => stepList.append(stepRow('', nextIndex())) }, icon('plus'), 'Lépés'))
    ),
    h('div', { class: 'row' }, submit, h('a', { href: editId ? `/recipe.html?id=${editId}` : '/', class: 'btn btn-ghost' }, 'Mégse'))
  );

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearFormErrors(form);
    const data = collect(form);

    // A szerver hibaüzenetei a sorszám alapján azonosítják a mezőt, ezért a
    // beküldés előtt újraszámozzuk a sorokat (a törölt sorok miatt lehetnek lyukak).
    form.querySelectorAll('.ingredient-row').forEach((row, i) => {
      row.querySelector('.ing-name').dataset.field = `ingredients[${i}].name`;
      row.querySelector('.ing-qty').dataset.field = `ingredients[${i}].quantity`;
    });
    form.querySelectorAll('.step-text').forEach((el, i) => { el.dataset.field = `steps[${i}]`; });

    withBusy(submit, async () => {
      try {
        const saved = editId ? await api.put(`/recipes/${editId}`, data) : await api.post('/recipes', data);
        window.location.href = `/recipe.html?id=${saved.id}`;
      } catch (error) {
        if (error instanceof ApiError && error.status === 400) {
          showFormErrors(form, error);
        } else {
          toast(error.message, 'error');
        }
      }
    });
  });

  return form;
}

async function start() {
  await init('recipe-edit');
  const user = await requireUser();
  const app = document.getElementById('app');
  render(app, loading());

  try {
    const categories = await api.get('/categories');
    let recipe = EMPTY_RECIPE;

    if (editId) {
      const existing = await api.get(`/recipes/${editId}`);
      if (existing.author.id !== user.id && user.role !== 'admin') {
        render(app, errorState(new Error('Csak a saját receptedet szerkesztheted.')));
        return;
      }
      recipe = {
        ...existing,
        categoryId: existing.category.id,
        ingredients: existing.ingredients.length ? existing.ingredients : EMPTY_RECIPE.ingredients,
      };
    }

    render(
      app,
      h('div', { class: 'page-header' }, h('div', {}, h('h1', {}, editId ? 'Recept szerkesztése' : 'Új recept'), h('p', { class: 'muted' }, 'A kép kivételével minden mező kötelező.'))),
      buildForm(recipe, categories)
    );
  } catch (error) {
    render(app, errorState(error));
  }
}

start();
