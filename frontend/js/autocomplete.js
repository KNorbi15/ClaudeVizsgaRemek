// Alapanyag-választó a receptszerkesztőben: gépelés közben javaslatokat mutat,
// és ha a beírt alapanyag még nincs a listában, „+ Új alapanyag” sorral fel is lehet venni.
//
// Működése röviden:
//  1. Gépeléskor lekéri a GET /api/ingredients?q=... végpontról a találatokat.
//  2. A találatokat egy listában mutatja a mező alatt (a beírt rész kiemelve).
//  3. Kattintásra (vagy ↑ ↓ és Enter billentyűvel) a mezőbe írja a választott nevet.
//  4. Az „+ Új alapanyag” sor a POST /api/ingredients végponttal elmenti az új alapanyagot.
import { api } from './api.js';
import { h } from './dom.js';
import { toast } from './layout.js';

let szamlalo = 0; // hogy minden listának egyedi id-ja legyen

// A név úgy, hogy a keresett rész <mark> elembe kerül (kiemelés).
function kiemelt(nev, kereses) {
  const hol = kereses ? nev.indexOf(kereses) : -1;
  if (hol === -1) {
    return nev;
  }
  return h('span', {}, nev.slice(0, hol), h('mark', {}, nev.slice(hol, hol + kereses.length)), nev.slice(hol + kereses.length));
}

export function ingredientAutocomplete(mezoBeallitasok) {
  szamlalo++;
  const listaId = `javaslatok-${szamlalo}`;
  const input = h('input', {
    ...mezoBeallitasok,
    type: 'text',
    autocomplete: 'off',
    role: 'combobox', // a képernyőolvasó így tudja, hogy javaslatlista tartozik hozzá
    'aria-expanded': 'false',
    'aria-controls': listaId,
  });
  const lista = h('ul', { id: listaId, class: 'autocomplete-list', role: 'listbox', 'aria-label': 'Alapanyag-javaslatok', hidden: true });
  const wrapper = h('div', { class: 'autocomplete' }, input, lista);

  let sorok = []; // a listában lévő javaslatok: { nev, uj }
  let kijelolt = -1; // a billentyűzettel kijelölt sor sorszáma

  function bezar() {
    lista.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    kijelolt = -1;
  }

  function kijelol(index) {
    kijelolt = index;
    [...lista.children].forEach((li, i) => li.setAttribute('aria-selected', i === index ? 'true' : 'false'));
  }

  async function valaszt(index) {
    const sor = sorok[index];
    bezar();
    if (!sor.uj) {
      input.value = sor.nev;
      return;
    }
    try {
      const alapanyag = await api.post('/ingredients', { name: sor.nev });
      input.value = alapanyag.name;
      toast(`„${alapanyag.name}” hozzáadva az alapanyagokhoz.`);
    } catch (error) {
      toast(error.message, 'error');
    }
  }

  async function keres() {
    // Ugyanúgy alakítjuk a szöveget, mint a szerver: kisbetű, egy szóköz a szavak között.
    const kereses = input.value.trim().replace(/\s+/g, ' ').toLowerCase();
    let talalatok;
    try {
      talalatok = await api.get(`/ingredients?limit=8&q=${encodeURIComponent(kereses)}`);
    } catch {
      return bezar();
    }
    // Ha közben továbbgépeltek vagy elhagyták a mezőt, ez a válasz már elavult.
    if (document.activeElement !== input || input.value.trim().replace(/\s+/g, ' ').toLowerCase() !== kereses) {
      return;
    }

    sorok = talalatok.map((t) => ({ nev: t.name, uj: false }));
    if (kereses.length >= 2 && !talalatok.some((t) => t.name === kereses)) {
      sorok.push({ nev: kereses, uj: true });
    }
    if (sorok.length === 0) {
      return bezar();
    }

    lista.replaceChildren(
      ...sorok.map((sor, i) =>
        h(
          'li',
          {
            role: 'option',
            class: sor.uj ? 'autocomplete-option autocomplete-new' : 'autocomplete-option',
            // mousedown-nál ne vegye el a fókuszt a mezőtől (különben a lista bezárulna kattintás előtt)
            onmousedown: (event) => event.preventDefault(),
            onclick: () => valaszt(i),
          },
          sor.uj
            ? [h('span', { class: 'autocomplete-plus', 'aria-hidden': 'true' }, '+'), h('span', {}, 'Új alapanyag: ', h('strong', {}, `„${sor.nev}”`))]
            : kiemelt(sor.nev, kereses)
        )
      )
    );
    lista.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    kijelol(-1);
  }

  input.addEventListener('input', keres);
  input.addEventListener('focus', keres);
  input.addEventListener('blur', bezar);
  input.addEventListener('keydown', (event) => {
    if (lista.hidden) {
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      kijelol(kijelolt + 1 < sorok.length ? kijelolt + 1 : 0);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      kijelol(kijelolt > 0 ? kijelolt - 1 : sorok.length - 1);
    } else if (event.key === 'Enter' && kijelolt >= 0) {
      event.preventDefault(); // ne küldje be az egész receptűrlapot
      valaszt(kijelolt);
    } else if (event.key === 'Escape') {
      bezar();
    }
  });

  return { wrapper, input };
}
