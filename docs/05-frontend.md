# 5. szakasz – Frontend (magyarázat a csapatnak)

A ReceptTár teljes felülete HTML5, CSS3 és Vanilla JavaScript (keretrendszer nélkül),
és mindenhol a valódi REST API-t használja. Asztali gépen és telefonon is kényelmesen használható.

## Képernyőképek

| Asztali | Mobil |
|---|---|
| ![Főoldal](kepek/asztali-fooldal.png) | ![Mobil főoldal](kepek/mobil-fooldal.png) |
| ![Recept](kepek/asztali-recept.png) | ![Mobil recept](kepek/mobil-recept.png) |
| ![Alapanyagkereső](kepek/asztali-alapanyagkereso.png) | ![Mobil bevásárlólista](kepek/mobil-bevasarlolista.png) |

## Oldalak

| Oldal | Fájl | Ki látja? | Fő funkciók |
|---|---|---|---|
| Főoldal | `index.html` → `js/pages/home.js` | mindenki | keresősáv, kategóriák, legjobbra értékelt és legújabb receptek |
| Receptek | `recipes.html` → `recipes.js` | mindenki | keresés, szűrés (kategória, nehézség, idő), rendezés, lapozás; a szűrők az URL-ben is benne vannak |
| Recept részletei | `recipe.html?id=` → `recipe.js` | mindenki | hozzávalók adagkalkulátorral, lépések, kedvenc, értékelés, bevásárlólistára, hozzászólások; szerzőnek/adminnak szerkesztés, törlés |
| Recept feltöltése / szerkesztése | `recipe-edit.html[?id=]` → `recipe-edit.js` | bejelentkezett | dinamikus hozzávaló- és lépéssorok, alapanyag-javaslatok, mezőnkénti hibaüzenetek |
| Bejelentkezés / Regisztráció | `login.html`, `register.html` | vendég | visszairányítás oda, ahonnan jött (`?next=`) |
| Profilom | `profile.html` → `profile.js` | bejelentkezett | saját receptek, profiladatok, jelszócsere |
| Nyilvános profil | `user.html?id=` → `user.js` | mindenki | bemutatkozás, receptjei |
| Kedvencek | `favorites.html` → `favorites.js` | bejelentkezett | mentett receptek, eltávolítás |
| Mi van itthon? | `ingredient-search.html` → `ingredient-search.js` | mindenki | alapanyagok kiválasztása, illeszkedő receptek a hiányzó hozzávalókkal |
| Bevásárlólisták | `shopping-lists.html` → `shopping-lists.js` | bejelentkezett | listák, tételek kipipálása, saját tétel, kipipáltak törlése |
| Adminisztráció | `admin.html` → `admin.js` | admin | felhasználók letiltása/engedélyezése, kategóriák kezelése |

## Felépítés

```
frontend/
├── *.html              minden oldal egy rövid HTML váz: <main id="app"> + egy JS modul
├── css/style.css       az egész oldal stílusa (változók → alapok → elrendezés → komponensek → oldalak → mobil)
├── assets/             ikonok (icons.svg), kategória-illusztrációk (img/*.svg), favicon
└── js/
    ├── api.js          az EGYETLEN hely, ahol a szerverrel beszélünk (fetch, hibakezelés)
    ├── auth.js         ki van bejelentkezve? védett oldalak, kijelentkezés
    ├── dom.js          h() elemkészítő, formázók (dátum, mennyiség, idő)
    ├── layout.js       fejléc, mobil alsó menü, lábléc, értesítések (toast)
    ├── components.js   receptkártya, csillagok, lapozó, üres állapot, űrlaphibák
    ├── autocomplete.js gépelésre szűrő alapanyag-választó „+ Új alapanyag” sorral (receptszerkesztő)
    └── pages/*.js      oldalanként egy modul
```

A JavaScript fájlok **ES modulok** (`<script type="module">`, `import` / `export`), így nem kell
semmilyen build eszköz: a böngésző közvetlenül betölti őket.

## Hogyan működik egy oldal? (példa: Receptek)

1. A böngésző betölti a `recipes.html`-t, ami betölti a `js/pages/recipes.js` modult.
2. `init('recipes')` lekéri a `GET /api/auth/me` végpontot, és felrajzolja a fejlécet és a mobil menüt
   (vendégnek „Bejelentkezés”, bejelentkezettnek „Új recept” és felhasználói menü).
3. Az oldal lekéri a kategóriákat, majd a recepteket: `api.get('/recipes?q=…&sort=…&page=…')`.
4. A választ a `recipeGrid()` komponens kártyákká alakítja.
5. Ha a felhasználó gépel vagy szűrőt vált, újra lekérdez (gépelésnél 350 ms késleltetéssel),
   és az URL-t is frissíti, hogy a találati oldal megosztható legyen.

## Fontos megoldások

### Biztonság a frontenden
- **XSS ellen:** felhasználói adatot soha nem írunk `innerHTML`-be. A `h()` függvény (`dom.js`) mindent
  szövegként (`textContent`) tesz az oldalra. A tesztben egy `<b>Nagyon</b> finom lett!` hozzászólás
  is szó szerint, nem félkövéren jelent meg.
- **Content-Security-Policy:** a szerver (helmet) csak a saját szkriptjeinket engedi futtatni, így
  egy bejuttatott `<script>` akkor sem futna le.
- **CSRF:** a munkamenet-cookie `SameSite=Strict`, így más oldalról indított kéréshez a böngésző nem küldi el; a frontendnek ehhez nem kell semmit tennie.
- **Nyílt átirányítás ellen:** a `?next=` csak az oldalon belüli címre irányíthat (`safeNextUrl`).
- A frontend csak *megjeleníti* a gombokat a jogosultság szerint; a valódi ellenőrzés mindig a szerveren van.

### Reszponzív (mobil) kialakítás
- **Mobile-first gondolkodás:** egy oszlopos elrendezés, nagy (min. 44 px) érintési felületek.
- **Alsó navigáció mobilon** (≤ 720 px): Főoldal, Receptek, Hűtő, Lista, Profil – hüvelykujjal elérhető.
- A bevásárlólista egy kézzel is kipipálható a boltban.
- **CSS Grid** (`repeat(auto-fill, minmax(260px, 1fr))`): a kártyák száma soronként magától igazodik.
- `clamp()` a címsorok méretéhez, `@media` töréspontok: 980 px (tablet) és 720 px (telefon).
- `prefers-reduced-motion`: aki kikapcsolta az animációkat, annak nincsenek.

### Akadálymentesség
- Szemantikus elemek: `header`, `nav`, `main`, `article`, `section`, `footer`.
- Minden űrlapmezőnek van `<label>`-je; a hibás mező `aria-invalid`, a hibaüzenet mellette jelenik meg.
- Ikon gomboknál `aria-label`; az értesítések `aria-live` régióban jelennek meg.
- Billentyűzettel is bejárható, látható fókuszjelzés (`:focus-visible`).
- A receptszerkesztő alapanyag-választója a WAI-ARIA *combobox* mintát követi (↑ ↓ Enter Esc), részletek: [07-extra-funkciok.md](07-extra-funkciok.md#4-alapanyag-választó-a-receptszerkesztőben-új-alapanyag-felvételével).

### Design
- Krémszínű háttér, narancssárga kiemelőszín, zöld másodlagos szín, lekerekített kártyák, finom árnyékok és hover animációk.
- A színek és méretek CSS változókban vannak (`:root`), így egy helyen módosíthatók.
- Ha a receptnek nincs képe, a kategóriájához tartozó saját készítésű illusztráció jelenik meg.

## Tesztelés

- **Automatizált böngészős ellenőrzés (Playwright, 2026.11.30.):** mind a 12 oldal (28 oldalbetöltés) asztali (1280 px)
  és mobil (390 px) nézetben, vendégként és adminként: **0 JavaScript hiba, 0 vízszintes görgetősáv**.
- **Végponttól végpontig folyamat mobil nézetben:** regisztráció → hibás regisztráció mezőhibái → kedvenc →
  értékelés → hozzászólás (HTML szövegként jelenik meg) → adagkalkulátor → bevásárlólistára → kipipálás →
  kedvencek oldal → új recept feltöltése → hibás recept mezőhibái → alapanyagkereső → kijelentkezés →
  védett oldal átirányít a belépéshez, majd vissza. Minden lépés sikeres volt.
- **Alapanyag-választó (Playwright, 2026.12.01.):** asztali és mobil nézetben gépelésre szűrés, kijelölés
  billentyűzettel, Esc, új alapanyag felvétele és megjelenése a javaslatok között: sikeres, 0 JavaScript hiba.
- A kézi teszteset-táblázat a `docs/08-teszteles.md` fájlban van.

## Lehetséges vizsgakérdések

1. Hogyan kommunikál a frontend a backenddel? Mi a `fetch`, és mi az `async/await`?
2. Miért nem használtok `innerHTML`-t a felhasználói adatokhoz?
3. Hogyan működik a reszponzív elrendezés? Mi a különbség a Grid és a Flexbox között?
4. Mi az ES modul, és miért nem kell hozzá build eszköz?
5. Honnan tudja a frontend, hogy a felhasználó be van-e jelentkezve?
6. Mi történik, ha a szerver 400-as hibát ad egy űrlap beküldésekor?
7. *(angolul)* How does the website adapt to a mobile phone screen?
