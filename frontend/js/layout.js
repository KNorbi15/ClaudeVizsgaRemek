// Közös oldalelemek: fejléc navigációval, mobil alsó menüsor, lábléc, értesítések (toast).
// Minden oldal az init() hívásával kezdi.
import { h, icon } from './dom.js';
import { getCurrentUser, logout } from './auth.js';

const MAIN_LINKS = [
  { href: '/', label: 'Főoldal', icon: 'home', page: 'home' },
  { href: '/recipes.html', label: 'Receptek', icon: 'book', page: 'recipes' },
  { href: '/ingredient-search.html', label: 'Mi van itthon?', short: 'Hűtő', icon: 'fridge', page: 'ingredients' },
];

function navLink(link, activePage, mobile = false) {
  const active = link.page === activePage;
  return h(
    'a',
    { href: link.href, class: `nav-link${active ? ' active' : ''}`, 'aria-current': active ? 'page' : null },
    icon(link.icon),
    h('span', {}, mobile && link.short ? link.short : link.label)
  );
}

function userMenu(user, activePage) {
  if (!user) {
    return [
      h('a', { href: '/login.html', class: 'btn btn-ghost btn-sm hide-sm' }, 'Bejelentkezés'),
      h('a', { href: '/register.html', class: 'btn btn-primary btn-sm' }, 'Regisztráció'),
    ];
  }
  return [
    h('a', { href: '/recipe-edit.html', class: 'btn btn-primary btn-sm' }, icon('plus'), h('span', { class: 'hide-sm' }, 'Új recept')),
    h(
      'details',
      { class: 'user-menu' },
      h('summary', { class: 'avatar-button', 'aria-label': 'Felhasználói menü' }, h('span', { class: 'avatar' }, user.username[0].toUpperCase())),
      h(
        'div',
        { class: 'user-menu-panel' },
        h('p', { class: 'user-menu-name' }, user.displayName || user.username),
        h('a', { href: '/profile.html', class: activePage === 'profile' ? 'active' : null }, icon('user'), 'Profilom'),
        h('a', { href: '/favorites.html' }, icon('heart'), 'Kedvencek'),
        h('a', { href: '/shopping-lists.html' }, icon('basket'), 'Bevásárlólisták'),
        user.role === 'admin' ? h('a', { href: '/admin.html' }, icon('shield'), 'Adminisztráció') : null,
        h('button', { type: 'button', onclick: () => logout() }, icon('logout'), 'Kijelentkezés')
      )
    ),
  ];
}

function header(user, activePage) {
  return h(
    'header',
    { class: 'site-header' },
    h(
      'div',
      { class: 'container header-inner' },
      h('a', { href: '/', class: 'logo', 'aria-label': 'RecipeHub főoldal' }, h('span', { class: 'logo-mark' }, 'R'), 'RecipeHub'),
      h('nav', { class: 'main-nav', 'aria-label': 'Fő navigáció' }, MAIN_LINKS.map((link) => navLink(link, activePage))),
      h('div', { class: 'header-actions' }, userMenu(user, activePage))
    )
  );
}

// Mobilon alul fix menüsor, hüvelykujjal elérhető gombokkal.
function bottomNav(user, activePage) {
  const links = [
    ...MAIN_LINKS,
    { href: user ? '/shopping-lists.html' : '/login.html', label: 'Lista', icon: 'basket', page: 'shopping' },
    { href: user ? '/profile.html' : '/login.html', label: user ? 'Profil' : 'Belépés', icon: 'user', page: 'profile' },
  ];
  return h('nav', { class: 'bottom-nav', 'aria-label': 'Mobil navigáció' }, links.map((link) => navLink(link, activePage, true)));
}

function footer() {
  return h(
    'footer',
    { class: 'site-footer' },
    h(
      'div',
      { class: 'container footer-inner' },
      h('p', {}, h('strong', {}, 'RecipeHub'), ' – Your recipes. Your kitchen. Your inspiration.'),
      h('p', { class: 'muted' }, 'Vizsgaremek, Szoftverfejlesztő és -tesztelő, 2026')
    )
  );
}

export function toast(message, type = 'success') {
  let region = document.querySelector('.toast-region');
  if (!region) {
    region = h('div', { class: 'toast-region', role: 'status', 'aria-live': 'polite' });
    document.body.append(region);
  }
  const item = h('div', { class: `toast toast-${type}` }, message);
  region.append(item);
  setTimeout(() => item.classList.add('toast-hide'), 3000);
  setTimeout(() => item.remove(), 3500);
}

// Hibaüzenet megjelenítése egy oldalrészen (pl. ha a szerver nem érhető el).
export function errorState(error) {
  return h(
    'div',
    { class: 'empty-state', role: 'alert' },
    h('p', { class: 'empty-title' }, 'Hoppá, valami hiba történt.'),
    h('p', { class: 'muted' }, error.message),
    h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => window.location.reload() }, 'Újrapróbálom')
  );
}

export async function init(activePage) {
  let user = null;
  try {
    user = await getCurrentUser();
  } catch {
    user = null;
  }
  document.body.prepend(header(user, activePage));
  document.body.append(footer(), bottomNav(user, activePage));

  // A felhasználói menü bezárása, ha máshová kattintanak.
  document.addEventListener('click', (event) => {
    const menu = document.querySelector('.user-menu[open]');
    if (menu && !menu.contains(event.target)) {
      menu.removeAttribute('open');
    }
  });
  return user;
}
