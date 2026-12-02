// Kis segédfüggvények a DOM kezeléséhez.
//
// FONTOS (XSS-védelem): felhasználótól származó szöveget soha nem írunk innerHTML-be.
// A h() függvény minden szöveget textContent-ként (szöveg csomópontként) tesz be,
// így egy "<script>" tartalmú receptcím is csak szövegként jelenik meg.

// Elem létrehozása: h('a', { href: '/x', class: 'btn' }, 'Szöveg', másikElem)
export function h(tag, attributes = {}, ...children) {
  const element = document.createElement(tag);

  for (const [name, value] of Object.entries(attributes)) {
    if (value === false || value === null || value === undefined) {
      continue;
    }
    if (name.startsWith('on') && typeof value === 'function') {
      element.addEventListener(name.slice(2).toLowerCase(), value);
    } else if (name === 'dataset') {
      Object.assign(element.dataset, value);
    } else if (value === true) {
      element.setAttribute(name, '');
    } else {
      element.setAttribute(name, value);
    }
  }

  appendChildren(element, children);
  return element;
}

function appendChildren(element, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) {
      continue;
    }
    element.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

// Egy elem teljes tartalmának cseréje.
export function render(target, ...children) {
  const element = typeof target === 'string' ? document.querySelector(target) : target;
  element.replaceChildren();
  appendChildren(element, children);
  return element;
}

// SVG ikon a sprite-ból (assets/icons.svg). A név fix, nem felhasználói adat.
export function icon(name, extraClass = '') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', `icon ${extraClass}`.trim());
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', `/assets/icons.svg#${name}`);
  svg.append(use);
  return svg;
}

export const qs = (selector, root = document) => root.querySelector(selector);

export function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

const dateFormatter = new Intl.DateTimeFormat('hu-HU', { year: 'numeric', month: 'long', day: 'numeric' });
export function formatDate(value) {
  return dateFormatter.format(new Date(value));
}

// Mennyiség magyar formátumban: 0.5 → "0,5", 300 → "300"
const numberFormatter = new Intl.NumberFormat('hu-HU', { maximumFractionDigits: 2 });
export function formatQuantity(quantity) {
  return quantity === null || quantity === undefined ? '' : numberFormatter.format(quantity);
}

export function formatMinutes(minutes) {
  if (minutes < 60) {
    return `${minutes} perc`;
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} óra ${rest} perc` : `${hours} óra`;
}

export const DIFFICULTY_LABELS = { easy: 'Könnyű', medium: 'Közepes', hard: 'Nehéz' };
