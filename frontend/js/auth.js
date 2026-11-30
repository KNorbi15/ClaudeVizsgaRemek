// A bejelentkezett felhasználó lekérése és kezelése a frontenden.
// A tényleges jogosultságot MINDIG a szerver ellenőrzi; itt csak azt döntjük el,
// mit mutassunk (pl. "Bejelentkezés" vagy "Profil" gomb).
import { api } from './api.js';

let currentUserPromise = null;

// Egy oldalbetöltés alatt csak egyszer kérdezzük le.
export function getCurrentUser() {
  if (!currentUserPromise) {
    // Vendég esetén a szerver data: null-t ad vissza.
    currentUserPromise = api.get('/auth/me');
  }
  return currentUserPromise;
}

// Védett oldalakon: ha nincs bejelentkezve, átirányítjuk a belépéshez,
// és utána visszahozzuk ugyanide.
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    const next = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `/login.html?next=${next}`;
    return new Promise(() => {}); // az átirányításig nem folytatjuk
  }
  return user;
}

export async function logout() {
  await api.post('/auth/logout');
  window.location.href = '/';
}

// Csak belső (ugyanazon az oldalon lévő) címre engedünk visszairányítani,
// különben egy rosszindulatú link külső oldalra küldhetné a felhasználót.
export function safeNextUrl(next) {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : '/';
}
