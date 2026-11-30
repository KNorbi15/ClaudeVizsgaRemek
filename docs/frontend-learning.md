# Frontend tanulási útmutató

> Kinek szól? Annak a csapattagnak, aki a vizsgán a felületet (asztali és mobil kliens) mutatja be.
> Cél: a végére el tudd magyarázni, hogyan jut el egy recept az adatbázisból a képernyőre,
> és miért működik telefonon is.

## 1. Olvasási sorrend

Ebben a sorrendben nyisd meg a fájlokat. Mindegyiknél a fájl eleji megjegyzést olvasd el először.

| # | Fájl | Mit tanulsz belőle? | Idő |
|---|---|---|---|
| 1 | `frontend/recipes.html` | egy oldal váza: `<main id="app">` + egy `<script type="module">` | 5 perc |
| 2 | `frontend/js/dom.js` | `h()` – így készülnek az elemek, és ezért nincs XSS | 20 perc |
| 3 | `frontend/js/api.js` | `fetch`, `async/await`, JSON, CSRF fejléc, hibakezelés | 20 perc |
| 4 | `frontend/js/auth.js` | ki van bejelentkezve, védett oldalak, `safeNextUrl` | 10 perc |
| 5 | `frontend/js/layout.js` | fejléc, mobil alsó menü, értesítések | 15 perc |
| 6 | `frontend/js/components.js` | újrahasznosítható részek: receptkártya, csillagok, lapozó, űrlaphibák | 20 perc |
| 7 | `frontend/js/pages/recipes.js` | egy teljes oldal: szűrők, URL, lapozás | 30 perc |
| 8 | `frontend/js/pages/recipe.js` | a legösszetettebb oldal: adagkalkulátor, kedvenc, értékelés, hozzászólás | 40 perc |
| 9 | `frontend/css/style.css` | változók → elrendezés → komponensek → mobil `@media` | 45 perc |

## 2. A legfontosabb fogalmak

### 2.1 ES modulok (`import` / `export`)
Minden JS fájl egy modul. Ami `export`-tal van jelölve, azt más fájl `import`-tal használhatja:

```js
// js/pages/recipes.js
import { api, toQuery } from '../api.js';
import { h, render } from '../dom.js';
```

A HTML-ben `<script type="module" src="/js/pages/recipes.js">` tölti be. A böngésző magától letölti
a többi importált fájlt is, ezért **nincs szükség build eszközre** (webpack, Vite stb.).

### 2.2 Elemek készítése a `h()` függvénnyel
```js
h('a', { href: '/recipe.html?id=3', class: 'btn' }, 'Megnézem')
// eredmény: <a href="/recipe.html?id=3" class="btn">Megnézem</a>
```
- az első paraméter a címke, a második az attribútumok, a többi a gyerekek (szöveg vagy elem);
- `onclick: () => …` eseménykezelőt tesz rá (`addEventListener`);
- **a szöveget mindig `document.createTextNode`-dal teszi be**, ezért egy `<script>` tartalmú receptcím
  is csak szövegként jelenik meg. Ezért nem használunk `innerHTML`-t felhasználói adathoz.

### 2.3 Kommunikáció a szerverrel (`api.js`)
```js
const data = await api.get('/recipes?q=leves&page=2');   // GET
await api.post('/recipes/3/comments', { body: 'Finom!' }); // POST JSON törzzsel
```
Mi történik belül?
1. `fetch('/api/recipes…')` – a böngésző HTTP kérést küld, a cookie-kat (munkamenet) magától csatolja.
2. Nem GET kérésnél `X-CSRF-Token` fejlécet is küld (a token az `rh_csrf` cookie-ból jön).
3. A válasz JSON: `{ success, data }`. Siker esetén a `data` részt adja vissza.
4. Hiba esetén `ApiError`-t dob (státusz, kód, üzenet, mezőnkénti hibák), amit az oldal `try/catch`-csel kezel.

**`async/await`:** a hálózati kérés időbe telik. Az `await` megvárja az eredményt anélkül, hogy
a böngésző lefagyna; közben a felhasználó görgethet, kattinthat.

### 2.4 Egy oldal életciklusa
```js
const user = await init('recipes');      // 1. ki van belépve? fejléc + mobil menü
const categories = await api.get('/categories');  // 2. adatok lekérése
render('#app', h(...), recipeGrid(items));         // 3. megjelenítés
```
Gépeléskor 350 ms-ot várunk (*debounce*), hogy ne minden betűnél menjen ki kérés, és a szűrőket az
URL-be is beírjuk (`history.replaceState`), így a találati oldal megosztható és frissítés után is megmarad.

### 2.5 Űrlapok és hibák
A szerver 400-as válaszában mezőnkénti hibák jönnek:
```json
{ "error": { "code": "VALIDATION_ERROR", "details": [ { "field": "title", "message": "A cím 3–150 karakter hosszú legyen." } ] } }
```
A `showFormErrors(form, error)` minden hibát a megfelelő mező alá ír, és a mezőt `aria-invalid="true"`-ra
állítja (a képernyőolvasó is felolvassa). A gomb a kérés idejére letiltódik (`withBusy`), hogy ne
lehessen kétszer beküldeni.

### 2.6 Reszponzív design (`style.css`)
| Eszköz | Hol? | Mire jó? |
|---|---|---|
| CSS változók (`:root { --accent: #e8742a; … }`) | fájl eleje | színek, távolságok egy helyen |
| `display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr))` | receptrács | annyi oszlop, amennyi kifér |
| Flexbox | fejléc, gombsorok | elemek egy sorban, igazítás |
| `clamp(1.9rem, 4vw, 2.8rem)` | címsorok | a betűméret a képernyővel nő, de korlátok között |
| `@media (max-width: 980px)` / `(max-width: 720px)` | fájl vége | tablet / telefon elrendezés |
| `.bottom-nav` | mobil | alsó menüsor, hüvelykujjal elérhető |
| `min-height: 44px` | gombok | elég nagy érintési felület |

**Grid vs. Flexbox:** a Grid kétdimenziós (sorok és oszlopok, pl. kártyarács), a Flexbox egydimenziós
(egy sor vagy oszlop, pl. menü).

### 2.7 Akadálymentesség
Szemantikus elemek (`header`, `nav`, `main`, `article`, `footer`), `<label for>` minden mezőhöz,
`aria-label` az ikon gombokon, `aria-live` az értesítéseknél, `:focus-visible` keret billentyűzetes
használathoz, `prefers-reduced-motion` az animációk kikapcsolásához.

## 3. Gyakorló feladatok

1. **Keresd meg**, hol rajzolódik ki a receptkártya (`components.js` → `recipeCard`). Adj hozzá egy
   új adatot (pl. a hozzászólások számát), és nézd meg az eredményt.
2. **Változtasd meg** a kiemelőszínt (`--accent`) a `:root` változóban. Hány helyen változott az oldal?
3. Nyisd meg a Chrome DevTools **Network** fülét, és keress rá egy receptre. Melyik kérés ment ki?
   Mi a válasz JSON szerkezete?
4. DevTools **eszköz-emulációval** (Ctrl+Shift+M) nézd meg az oldalt 360 px szélesen. Mi változik 720 px alatt?
5. Írj egy hozzászólást `<i>teszt</i>` szöveggel. Miért nem dőlt betűs?
6. Kapcsold ki a szervert, és frissítsd az oldalt. Milyen hibaüzenetet látsz, és melyik függvény írja ki?

## 4. Ellenőrző kérdések (vizsgára)

1. Hogyan kommunikál a frontend a backenddel? Mi a `fetch`, és mi az `async/await`?
2. Miért nem használunk `innerHTML`-t felhasználói adathoz? Mi az XSS?
3. Mi az ES modul, és miért nem kell hozzá build eszköz?
4. Honnan tudja a frontend, hogy a felhasználó be van-e jelentkezve? Elég-e ez a biztonsághoz? (Nem: a szerver is ellenőriz.)
5. Mi történik, ha a szerver 400-as hibát ad egy űrlap beküldésekor?
6. Mi a különbség a CSS Grid és a Flexbox között? Hol használjátok őket?
7. Mi a „mobile-first” gondolkodás? Mi változik a mobil nézetben?
8. Mi az a debounce, és miért kell a keresőmezőnél?
9. *(angolul)* How does the website adapt to a mobile phone screen?
10. *(angolul)* What happens in the browser when I click the "Add to favourites" button?
