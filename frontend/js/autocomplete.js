// Saját, gépelés közben szűrő alapanyag-választó (a böngésző <datalist> listája helyett,
// amelynek a kinézetét nem lehet stílusozni, és minden böngészőben máshogy néz ki).
//
// Használat:  const field = ingredientAutocomplete({ id: 'ing-name-0', value: 'liszt', ... });
//
// Működés:
//  - gépelés közben (rövid várakozás után) a GET /api/ingredients?q=... végpontot hívja,
//  - a találatokban kiemeli a beírt részt,
//  - ha a beírt név még nincs a listában, megjelenik a „+ Új alapanyag: „…”” sor,
//    ami a POST /api/ingredients végponttal elmenti az új alapanyagot,
//  - billentyűzettel is kezelhető: ↑ ↓ mozgás, Enter választás, Esc bezárás.
//
// Akadálymentesség: a WAI-ARIA „combobox” mintát követi (role="combobox" a mezőn,
// role="listbox" a listán, aria-activedescendant jelzi a kijelölt sort a felolvasónak).
import { api } from './api.js';
import { h } from './dom.js';
import { toast } from './layout.js';

const SEARCH_DELAY_MS = 150;
const MAX_RESULTS = 8;
let instanceCounter = 0;

// Ugyanúgy egységesítjük a nevet, mint a szerver (kisbetű, egy szóköz).
const normalize = (text) => text.trim().replace(/\s+/g, ' ').toLowerCase();

// A név megjelenítése úgy, hogy a keresett rész <mark> elembe kerül (textContent-tel, XSS-biztosan).
function highlighted(name, query) {
  const start = query ? name.indexOf(query) : -1;
  if (start === -1) {
    return [name];
  }
  return [name.slice(0, start), h('mark', {}, name.slice(start, start + query.length)), name.slice(start + query.length)];
}

export function ingredientAutocomplete(inputAttributes) {
  const listId = `ac-list-${++instanceCounter}`;
  const input = h('input', {
    ...inputAttributes,
    type: 'text',
    autocomplete: 'off',
    role: 'combobox',
    'aria-autocomplete': 'list',
    'aria-expanded': 'false',
    'aria-controls': listId,
  });
  const list = h('ul', { id: listId, class: 'autocomplete-list', role: 'listbox', 'aria-label': 'Alapanyag-javaslatok', hidden: true });
  const wrapper = h('div', { class: 'autocomplete' }, input, list);

  let options = []; // [{ type: 'existing' | 'new', name }]
  let activeIndex = -1;
  let timer = null;
  let requestNumber = 0;
  const cache = new Map();

  function close() {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    activeIndex = -1;
  }

  function setActive(index) {
    activeIndex = index;
    [...list.children].forEach((item, i) => item.setAttribute('aria-selected', String(i === index)));
    const item = list.children[index];
    if (item) {
      input.setAttribute('aria-activedescendant', item.id);
      item.scrollIntoView({ block: 'nearest' });
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  }

  function show(items, query) {
    options = items.map((item) => ({ type: 'existing', name: item.name }));
    if (query.length >= 2 && !items.some((item) => item.name === query)) {
      options.push({ type: 'new', name: query });
    }
    if (options.length === 0) {
      close();
      return;
    }

    list.replaceChildren(
      ...options.map((option, i) =>
        h(
          'li',
          {
            id: `${listId}-${i}`,
            role: 'option',
            class: option.type === 'new' ? 'autocomplete-option autocomplete-new' : 'autocomplete-option',
            'aria-selected': 'false',
            // mousedown helyett pointerdown: így a mező nem veszíti el a fókuszt kattintáskor
            onpointerdown: (event) => event.preventDefault(),
            onclick: () => choose(i),
          },
          option.type === 'new'
            ? [h('span', { class: 'autocomplete-plus', 'aria-hidden': 'true' }, '+'), h('span', {}, 'Új alapanyag: ', h('strong', {}, `„${option.name}”`))]
            : h('span', {}, highlighted(option.name, query))
        )
      )
    );
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    setActive(-1);
  }

  async function search() {
    const query = normalize(input.value);
    const current = ++requestNumber;
    try {
      if (!cache.has(query)) {
        cache.set(query, await api.get(`/ingredients?limit=${MAX_RESULTS}${query ? `&q=${encodeURIComponent(query)}` : ''}`));
      }
      // Ha közben újabb gépelés indított keresést, a régi választ eldobjuk.
      if (current === requestNumber && document.activeElement === input) {
        show(cache.get(query), query);
      }
    } catch {
      close();
    }
  }

  function scheduleSearch() {
    clearTimeout(timer);
    timer = setTimeout(search, SEARCH_DELAY_MS);
  }

  async function choose(index) {
    const option = options[index];
    if (!option) {
      return;
    }
    close();
    if (option.type === 'existing') {
      input.value = option.name;
      return;
    }
    try {
      const created = await api.post('/ingredients', { name: option.name });
      input.value = created.name;
      cache.clear(); // a következő kereséskor már az új alapanyag is szerepeljen
      toast(`„${created.name}” hozzáadva az alapanyagokhoz.`);
    } catch (error) {
      toast(error.message, 'error');
    }
  }

  input.addEventListener('input', scheduleSearch);
  input.addEventListener('focus', scheduleSearch);
  input.addEventListener('blur', () => {
    clearTimeout(timer);
    close();
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (list.hidden) {
        search();
        return;
      }
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const count = options.length;
      setActive(activeIndex < 0 ? (step > 0 ? 0 : count - 1) : (activeIndex + step + count) % count);
    } else if (event.key === 'Enter' && !list.hidden && activeIndex >= 0) {
      event.preventDefault(); // ne küldje be az egész receptűrlapot
      choose(activeIndex);
    } else if (event.key === 'Escape' && !list.hidden) {
      event.preventDefault();
      close();
    }
  });

  return { wrapper, input };
}
