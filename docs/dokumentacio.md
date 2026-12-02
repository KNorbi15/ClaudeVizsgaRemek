# ReceptTár – Projektdokumentáció

*Your recipes. Your kitchen. Your inspiration.*

**Szoftverfejlesztő és -tesztelő vizsgaremek, 2026**
Csapat: *[1. csapattag neve]* · *[2. csapattag neve]* · *[3. csapattag neve]*
Forráskód: <https://github.com/KNorbi15/ClaudeVizsgaRemek>

---

## Tartalom

1. [A szoftver célja](#1-a-szoftver-célja)
2. [Csapat és munkamegosztás](#2-csapat-és-munkamegosztás)
3. [Felhasznált technológiák és eszközök](#3-felhasznált-technológiák-és-eszközök)
4. [Rendszerkövetelmények](#4-rendszerkövetelmények)
5. [Telepítés és indítás](#5-telepítés-és-indítás)
6. [A rendszer felépítése](#6-a-rendszer-felépítése)
7. [Adatbázis](#7-adatbázis)
8. [REST API](#8-rest-api)
9. [Frontend (asztali és mobil kliens)](#9-frontend-asztali-és-mobil-kliens)
10. [Biztonság](#10-biztonság)
11. [Tesztelés](#11-tesztelés)
12. [Felhasználói kézikönyv](#12-felhasználói-kézikönyv)
13. [Továbbfejlesztési lehetőségek](#13-továbbfejlesztési-lehetőségek)
14. [Források](#14-források)

---

## 1. A szoftver célja

A ReceptTár egy reszponzív, receptmegosztó webalkalmazás. A felhasználók recepteket tölthetnek fel,
kereshetnek közöttük (akár az otthon lévő alapanyagaik alapján is), elmenthetik, értékelhetik és
hozzászólhatnak, a hozzávalókból pedig egy gombnyomással bevásárlólistát készíthetnek.

**A megoldott probléma:** a receptek ma szét vannak szórva füzetekben, képernyőképeken és közösségi
oldalakon. A ReceptTár egy helyre gyűjti őket, kereshetővé teszi, és a főzés előtti teendőket is
segíti: átszámolja a mennyiségeket más adagszámra, és bevásárlólistát készít, amit a boltban
telefonon, egy kézzel lehet kipipálni.

**Célcsoport:** otthon főző fiatalok és családok, akik telefonon és számítógépen is használnák.

**Szerepkörök:**

| Szerepkör | Mit tehet? |
|---|---|
| Vendég | receptek böngészése, keresése, megtekintése, alapanyagkereső; regisztráció, belépés |
| Felhasználó | + saját receptek feltöltése, szerkesztése, törlése; kedvencek; értékelés; hozzászólás; bevásárlólista; profil |
| Adminisztrátor | + bármely recept és hozzászólás törlése (moderáció), kategóriák kezelése, felhasználók letiltása |

A teljes követelményspecifikáció (azonosítókkal, felhasználói történetekkel): [requirements.md](requirements.md).

## 2. Csapat és munkamegosztás

> A neveket és a pontos felosztást a csapat tölti ki. Az alábbi felosztás a tanulási anyagokhoz igazodik,
> így mindenki a saját részét tudja a legmélyebben bemutatni.

| Csapattag | Fő terület | Felelős fájlok | Tanulási anyag |
|---|---|---|---|
| *[1. csapattag]* | Frontend, reszponzív design, mobil nézet | `frontend/` | [frontend-learning.md](frontend-learning.md) |
| *[2. csapattag]* | Backend, REST API, hitelesítés, biztonság | `backend/src/` | [backend-learning.md](backend-learning.md) |
| *[3. csapattag]* | Adatbázis, tesztelés, dokumentáció | `database/`, `backend/tests/`, `docs/` | [database-testing-learning.md](database-testing-learning.md) |

**Projektszervezés:** a kód a GitHubon van, minden fejlesztési szakasz külön commit, a változások
pull requesten keresztül kerülnek a fő ágba, ahol a csapat átnézi őket. A fejlesztés 10 szakaszban
haladt (0. követelmények → 9. dokumentáció), mindegyikhez készült egy magyar magyarázó fájl:

| Szakasz | Tartalom | Magyarázat |
|---|---|---|
| 0 | Követelményspecifikáció | [requirements.md](requirements.md) |
| 1 | Projektstruktúra, Express szerver | [01-projektstruktura.md](01-projektstruktura.md) |
| 2 | MySQL adatbázis | [02-adatbazis.md](02-adatbazis.md) |
| 3 | Recept REST API | [03-rest-api.md](03-rest-api.md) |
| 4 | Regisztráció, bejelentkezés, biztonság | [04-hitelesites.md](04-hitelesites.md) |
| 5 | Frontend | [05-frontend.md](05-frontend.md) |
| 6 | Kedvencek, értékelés, hozzászólás, admin | [06-kozossegi-funkciok.md](06-kozossegi-funkciok.md) |
| 7 | Alapanyagkereső, adagkalkulátor, bevásárlólista | [07-extra-funkciok.md](07-extra-funkciok.md) |
| 8 | Tesztelés és biztonság | [08-teszteles.md](08-teszteles.md) |
| 9 | Dokumentáció, vizsgafelkészülés | ez a fájl, [english-summary.md](english-summary.md) |
| 10 | Egyszerűsítés a csapat tudásszintjéhez, teljesen magyar felület | [10-egyszerusites.md](10-egyszerusites.md) |

## 3. Felhasznált technológiák és eszközök

| Terület | Technológia | Miért ezt választottuk? |
|---|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript (ES modulok) | nincs build lépés, a böngésző közvetlenül futtatja; minden sor érthető, nincs „varázslat” |
| Backend | Node.js 22, Express 5 | JavaScript a szerveren is, egyszerű, elterjedt; az Express 5 az async hibákat is elkapja |
| Adatbázis | MySQL / MariaDB (XAMPP), `mysql2/promise` | relációs adatok (felhasználó–recept–hozzávaló), az iskolában is ezt tanultuk |
| Jelszó | bcrypt | lassú, sózott hash, erre tervezték |
| Validáció | express-validator | szabályok deklaratívan, mezőnkénti hibaüzenettel |
| Biztonság | helmet, cookie-parser, express-rate-limit | HTTP fejlécek, cookie-k, jelszó-próbálgatás ellen |
| Tesztelés | Jest, Supertest, Playwright | egység- és API-tesztek; böngészős ellenőrzés |
| Verziókezelés | Git, GitHub | csapatmunka, pull requestek |
| Fejlesztői eszközök | Visual Studio Code, XAMPP (phpMyAdmin), Chrome DevTools, Mermaid (ER-diagram) | |

Külső függőség csak a backendben van (8 csomag + 2 fejlesztői); a frontend semmilyen külső könyvtárat nem használ.

## 4. Rendszerkövetelmények

**Szerver (fejlesztői gép):**
- Windows 10/11, Linux vagy macOS
- Node.js **22** vagy újabb
- MySQL 8 vagy MariaDB 10.4+ (pl. XAMPP 8.x)
- kb. 150 MB szabad hely (`node_modules`-szal)

**Kliens (felhasználó):**
- bármely modern böngésző (Chrome, Edge, Firefox, Safari utolsó két verziója), JavaScript bekapcsolva
- képernyő: 360 px széles telefontól 1920 px-es monitorig tesztelve

## 5. Telepítés és indítás

1. Telepítsd a [Node.js](https://nodejs.org/)-t (22+) és a [XAMPP](https://www.apachefriends.org/)-ot.
2. XAMPP Control Panel → **MySQL → Start**.
3. Töltsd le a projektet: `git clone https://github.com/KNorbi15/ClaudeVizsgaRemek.git`
4. Parancssorban:

```bash
cd ClaudeVizsgaRemek/backend
npm install                 # függőségek
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
npm run db:reset            # adatbázis létrehozása tesztadatokkal
npm start                   # szerver indítása
```

5. Böngészőben: <http://localhost:3000>

**Tesztfelhasználók** (jelszó mindegyiknél `Jelszo123!`):

| E-mail | Szerepkör |
|---|---|
| `admin@example.com` | admin |
| `anna@example.com` | felhasználó |
| `peter@example.com` | felhasználó (van bevásárlólistája) |
| `eszter@example.com` | felhasználó |

**Alternatíva phpMyAdminnal:** a `database/recipehub_dump.sql` importálható (Importálás fül), ez
létrehozza a `recipehub` adatbázist az adatokkal együtt.

**Beállítások (`backend/.env`):** `PORT`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`,
`SESSION_DAYS` (munkamenet hossza), `AUTH_RATE_LIMIT` (belépési kísérletek 15 percenként).
A `.env` nem kerül fel a GitHubra; a minta a `.env.example`.

## 6. A rendszer felépítése

```
 Böngésző (asztali / mobil)
   │  HTML, CSS, JS (ES modulok)          frontend/
   │  fetch() → JSON
   ▼
 Express szerver (Node.js)                backend/src/
   ├─ middleware: helmet → JSON → cookie → bejelentkezett felhasználó (req.user)
   ├─ routes        témánként egy router fájl: végpontok, paraméterezett SQL, válasz
   ├─ validation    bemenet ellenőrzése (express-validator), a végén validate
   ├─ middleware    jogosultság (csakBejelentkezve, csakAdmin), keresRecept / keresTetel
   └─ hibakezelo    404 és egységes JSON hibaválasz
   │  mysql2/promise (connection pool)
   ▼
 MySQL / MariaDB                          database/
```

**Egy kérés útja** (pl. új hozzászólás): `POST /api/recipes/3/comments` →
a cookie alapján `req.user` → `csakBejelentkezve` → `hozzaszolasValidation` (2–1000 karakter) →
`keresRecept` (létezik a recept? ha nem: 404) → a végpont: `INSERT INTO reviews … ON DUPLICATE KEY UPDATE body = …` →
`201 { success: true, data: {…} }`.

**Felépítés:** ugyanaz, mint az iskolai Express feladatokban (router fájl + validation fájl + `findItem`-szerű
middleware), csak az adatok MySQL-ben vannak. SQL csak a `routes` fájlokban és a `receptAdatok.js`-ben van, mindig
`?` paraméterekkel; `process.env`-et csak a `config.js` olvas.

**Mappaszerkezet:**

```
ClaudeVizsgaRemek/
├── backend/      src/ (app.js, config.js, db.js, routes/, validation/, middleware/, segedek.js),
│                 tests/ (egység + integration/), scripts/db-setup.js, package.json, .env.example
├── frontend/     12 HTML oldal, css/style.css, js/ (api, auth, dom, layout, components, pages/),
│                 assets/ (ikonok, kategóriaképek)
├── database/     schema.sql, seed.sql, seed-receptek.sql, queries.sql, recipehub_dump.sql, er-diagram.png/.mmd
└── docs/         dokumentáció (ez a mappa)
```

## 7. Adatbázis

![ER-diagram](../database/er-diagram.png)

**8 tábla, 9 idegen kulcs**, 3. normálformában, InnoDB motorral, `utf8mb4_hungarian_ci` rendezéssel (helyes magyar ábécérend).

| Tábla | Tartalom | Fontos kapcsolat |
|---|---|---|
| `users` | felhasználók (bcrypt jelszó-hash, szerepkör, aktív-e) és a bejelentkezés (a token SHA-256 hash-e, lejárat) | |
| `categories` | receptkategóriák (egyedi név) | |
| `recipes` | receptek | users 1:N, categories 1:N (RESTRICT) |
| `ingredients` | alapanyag-törzs (egyedi név) | |
| `recipe_ingredients` | recept–alapanyag kapcsolótábla mennyiséggel, mértékegységgel | N:M feloldása |
| `favorites` | kedvencek | users N:M recipes |
| `reviews` | vélemények: értékelés 1–5 (CHECK) és/vagy hozzászólás | users N:M recipes, egyedi (user_id, recipe_id) = egy vélemény receptenként |
| `shopping_items` | bevásárlólista tételei (mindenkinek egy listája) | users 1:N, törléskor CASCADE |

A korábbi 11 táblás változatot egyszerűsítettük (11 → 8 tábla, 15 → 9 kapcsolat); a változások indoklása: [02-adatbazis.md](02-adatbazis.md#egyszerűsítés-11-helyett-8-tábla).

Részletes magyarázat (kulcsok, indexek, megszorítások, példalekérdezések): [02-adatbazis.md](02-adatbazis.md).
Fájlok: `database/schema.sql` (szerkezet), `seed.sql` (tesztadatok), `seed-receptek.sql` (45 bemutató recept képekkel), `queries.sql` (példalekérdezések),
`recipehub_dump.sql` (teljes export), `er-diagram.png`.

## 8. REST API

Minden végpont a `/api` alatt van, és mindig JSON-t ad vissza egységes formában:

```json
{ "success": true,  "data": { … } }
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "…", "details": [ … ] } }
```

| Modul | Végpontok | Leírás |
|---|---|---|
| Állapot | `GET /health` | szerver + adatbázis állapota |
| Hitelesítés | `POST /auth/register`, `/login`, `/logout`, `GET /auth/me` | [04-hitelesites.md](04-hitelesites.md) |
| Felhasználók | `GET/PUT /users/me`, `PUT /users/me/password`, `GET /users/:id` | profil |
| Receptek | `GET/POST /recipes`, `GET/PUT/DELETE /recipes/:id`, `GET /recipes/by-ingredients` | [03-rest-api.md](03-rest-api.md), [07](07-extra-funkciok.md) |
| Értékelés, hozzászólás | `PUT/DELETE /recipes/:id/rating`, `GET/POST /recipes/:id/comments`, `DELETE /comments/:id` | [06-kozossegi-funkciok.md](06-kozossegi-funkciok.md) |
| Kedvencek | `GET /favorites`, `POST/DELETE /favorites/:recipeId` | |
| Kategóriák, alapanyagok | `GET/POST /categories`, `PUT/DELETE /categories/:id`, `GET /ingredients?q=`, `POST /ingredients` | |
| Bevásárlólista | `GET /shopping-list`, `POST /shopping-list/from-recipe`, `POST /shopping-list/items`, `PATCH/DELETE /shopping-list/items/:id` | [07-extra-funkciok.md](07-extra-funkciok.md) |
| Admin | `GET /admin/users`, `PATCH /admin/users/:id` | |

**Státuszkódok:** 200 OK, 201 létrehozva, 204 törölve, 400 hibás bemenet, 401 nincs bejelentkezve,
403 nincs jogosultság, 404 nem található, 409 ütközés (pl. foglalt e-mail), 413 túl nagy kérés,
429 túl sok próbálkozás, 500 váratlan hiba, 503 az adatbázis nem érhető el.

## 9. Frontend (asztali és mobil kliens)

| Asztali | Mobil |
|---|---|
| ![Főoldal](kepek/asztali-fooldal.png) | ![Mobil recept](kepek/mobil-recept.png) |

- **12 oldal:** főoldal, receptlista (keresés, szűrők, rendezés, lapozás), recept részletei,
  recept feltöltése/szerkesztése, belépés, regisztráció, saját profil, nyilvános profil, kedvencek,
  „Mi van itthon?”, bevásárlólista, adminisztráció.
- **Mobil kliens:** külön mobil elrendezés ≤ 720 px alatt: alsó navigációs sáv (Főoldal, Receptek, Hűtő,
  Lista, Profil), legalább 44 px-es érintési felületek, egy oszlopos tartalom, egy kézzel kipipálható
  bevásárlólista.
- **Asztali kliens:** felső navigáció, többoszlopos rácsos kártyaelrendezés (CSS Grid), oldalsó szűrők.
- **Akadálymentesség:** szemantikus HTML, minden mezőnek címke, `aria-invalid` hibás mezőn,
  billentyűzettel bejárható, látható fókusz, `prefers-reduced-motion`.

Részletek: [05-frontend.md](05-frontend.md).

## 10. Biztonság

| Védelem | Megvalósítás |
|---|---|
| Jelszavak | bcrypt hash (10-es költség), sosem kerül vissza a válaszba |
| Munkamenet | véletlen token `HttpOnly`, `SameSite=Lax` (élesben `Secure`) cookie-ban; az adatbázisban csak a hash-e; lejár, kijelentkezéskor és letiltáskor törlődik |
| CSRF | a munkamenet-cookie `SameSite=Strict`: más oldalról indított kéréshez a böngésző nem küldi el |
| SQL injection | kizárólag paraméterezett lekérdezések (`?`), a rendezés csak engedélyezett listából |
| XSS | a frontend `textContent`-tel ír ki; Content-Security-Policy: csak saját szkript fut |
| Jogosultság | mindig a szerveren (`csakBejelentkezve`, `csakAdmin`, `modosithatja`: szerző vagy admin) |
| Bemenet | express-validator minden végponton; ismeretlen mezők eldobása (pl. `role` nem adható meg) |
| Próbálgatás | 15 percenként 10 belépési/regisztrációs kísérlet, utána 429 |
| Fejlécek | helmet (CSP, `X-Content-Type-Options`, `X-Frame-Options`…), `X-Powered-By` kikapcsolva |
| Titkok | `.env`-ben, ami nincs a GitHubon |

Részletek: [04-hitelesites.md](04-hitelesites.md), [08-teszteles.md](08-teszteles.md#4-biztonsági-vizsgálat).

## 11. Tesztelés

| | Darab | Eredmény |
|---|---|---|
| Egységtesztek (`npm test`) | 28 | 28/28 sikeres |
| Adatbázis- és API-tesztek (`npm run test:db`) | 148 | 148/148 sikeres |
| Kódlefedettség (`npm run test:coverage`) | | 98,0 % sor, 100 % függvény |
| Böngészős ellenőrzés (Playwright) | 12 oldal, 360 / 390 / 1280 / 1920 px | 0 JS hiba, 0 vízszintes görgetés |
| Végponttól végpontig folyamat mobilon | 12 lépés | mind sikeres |
| Hibajegyzék | 8 hiba | mind javítva |

A tesztterv, a tesztesetek, a valódi futtatási kimenetek és a hibajegyzék: [08-teszteles.md](08-teszteles.md).

## 12. Felhasználói kézikönyv

### Regisztráció és belépés
1. Kattints a jobb felső **Regisztráció** gombra (mobilon alul a **Belépés** ikonra, majd „Regisztrálj”).
2. Add meg a felhasználóneved (3–30 karakter: ékezet nélküli betű, szám, pont vagy aláhúzás),
   e-mail címed és jelszavad (8–72 karakter, betű és szám is legyen benne).
3. Sikeres regisztráció után már be is vagy jelentkezve.

### Receptek keresése
- A **főoldalon** a keresősávba írj egy szót (pl. „leves”), vagy kattints egy kategóriára.
- A **Receptek** oldalon szűrhetsz kategóriára, nehézségre és maximális időre, és rendezheted a
  listát (legújabb, legjobbra értékelt, leggyorsabb, név szerint, legrégebbi). A szűrt oldal címe megosztható.

### Mit főzzek abból, ami otthon van?
1. Nyisd meg a **Mi van itthon?** oldalt (mobilon: **Hűtő**).
2. Kezdd el írni egy alapanyag nevét, és válaszd ki a javaslatok közül. Ismételd meg a többivel.
3. A találatok elején azok a receptek vannak, amelyekhez a legtöbb alapanyagod megvan;
   mindegyiknél látod, mi hiányzik még.

### Egy recept oldalán
- **Adagszám:** a `−` / `+` gombokkal átszámolhatod a mennyiségeket.
- **Kedvencekhez:** a szív gombbal mentheted (bejelentkezve).
- **Értékelés:** kattints a csillagokra (1–5). A saját receptedet nem értékelheted.
- **Bevásárlólistára:** a hozzávalók a kiválasztott adagszámmal a bevásárlólistádra kerülnek (az azonos tételek összeadódnak).
- **Hozzászólás:** az oldal alján írhatsz (receptenként egyet, újabb küldéskor a régi frissül); a sajátodat a kuka ikonnal törölheted.

### Saját recept feltöltése
1. Kattints az **Új recept** gombra.
2. Töltsd ki a címet, leírást, kategóriát, időt, adagszámot, nehézséget (kép URL nem kötelező).
3. Add hozzá a hozzávalókat (a névnél javaslatokat kapsz) és a lépéseket. A sorok a `+` gombbal bővíthetők.
4. **Recept közzététele.** Ha valami hibás, a mező alatt piros üzenet mutatja, mit kell javítani.
5. Később a recept oldalán a **Szerkesztés** / **Törlés** gombbal módosíthatod.

### Bevásárlólista a boltban
- **Lista** menüpont → koppints a tételekre a kipipáláshoz.
- Saját tételt (pl. „kenyér”) a **Hozzáad** sorban vehetsz fel; a **Kipipáltak törlése** gomb kitakarít.

### Profil
- **Profilom:** megjelenített név, bemutatkozás, jelszócsere, a saját receptjeid.
- Más felhasználó nevére kattintva a nyilvános profilját és receptjeit látod.

### Adminisztrátoroknak
- Felhasználói menü → **Adminisztráció**: felhasználók letiltása / engedélyezése, kategóriák
  létrehozása, átnevezése, törlése (receptet tartalmazó kategória nem törölhető).
- Bármely recept és hozzászólás törölhető a recept oldaláról.

## 13. Továbbfejlesztési lehetőségek

- Képfeltöltés a receptekhez (most kép-URL adható meg).
- Elfelejtett jelszó e-mailes visszaállítása.
- Recept „elkészítettem” jelölése, saját jegyzetek.
- Heti menütervező, ami a bevásárlólistát is összeállítja.
- Telepíthető mobilalkalmazás (PWA: offline bevásárlólista).
- Natív asztali adminfelület (C# / Java) ugyanarra a REST API-ra.

## 14. Források

- Node.js dokumentáció – <https://nodejs.org/docs/latest-v22.x/api/>
- Express 5 – <https://expressjs.com/>
- MDN Web Docs (HTML, CSS, JavaScript, Fetch API, ARIA) – <https://developer.mozilla.org/>
- MySQL 8 referencia – <https://dev.mysql.com/doc/refman/8.0/en/>, MariaDB – <https://mariadb.com/kb/>
- express-validator – <https://express-validator.github.io/>
- Jest – <https://jestjs.io/>, Supertest – <https://github.com/ladjs/supertest>
- OWASP Cheat Sheet Series (jelszótárolás, CSRF, XSS) – <https://cheatsheetseries.owasp.org/>
- Szoftverfejlesztő és -tesztelő képzési és kimeneti követelmény (2023.11.21., v3)
- A fejlesztés során AI asszisztenst (Claude Code) is használtunk; a kódot a csapat átnézte, és a
  tanulási anyagok alapján minden részét el tudja magyarázni.
