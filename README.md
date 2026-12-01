# ReceptTár

*Your recipes. Your kitchen. Your inspiration.*

Reszponzív receptmegosztó webalkalmazás – a Szoftverfejlesztő és -tesztelő szakma háromfős vizsgaremeke.

| Réteg | Technológia |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js 22+, Express 5 |
| Adatbázis | MySQL / MariaDB (XAMPP), mysql2/promise |
| Tesztelés | Jest, Supertest |

## Mappaszerkezet

```
ClaudeVizsgaRemek/
├── CLAUDE.md               # Állandó útmutató a Claude Code-nak (szabályok, felépítés)
├── README.md
├── backend/                # REST API szerver
│   ├── .env.example        # Minta a környezeti változókhoz (.env-be kell másolni)
│   ├── package.json
│   ├── src/
│   │   ├── server.js       # Belépési pont: elindítja a szervert
│   │   ├── app.js          # Express alkalmazás összeállítása (middleware-ek, útvonalak)
│   │   ├── config.js       # Beállítások (.env beolvasása)
│   │   ├── db.js           # Kapcsolat az adatbázishoz (pool)
│   │   ├── routes/         # Témánként egy router fájl: végpontok + SQL (mint a suli kozep.js)
│   │   ├── validation/     # express-validator szabályok (mint a suli validation.js)
│   │   ├── middleware/     # Bejelentkezett felhasználó, jogosultság, validate, hibakezelés
│   │   ├── receptAdatok.js # A recept lekérdezése (több router is használja), keresRecept
│   │   └── segedek.js      # Kis közös függvények (hiba(), lapozás, adagkalkulátor)
│   ├── scripts/            # db-setup.js: adatbázis létrehozása / visszaállítása
│   └── tests/              # Jest + Supertest tesztek (integration/: adatbázist igénylő tesztek)
├── frontend/               # Statikus weboldal, a backend szolgálja ki
│   ├── index.html
│   ├── css/
│   ├── js/
│   └── assets/
├── database/               # schema.sql, seed.sql, seed-receptek.sql, queries.sql, dump, ER-diagram
└── docs/                   # Magyar nyelvű dokumentáció
    ├── requirements.md     # Követelményspecifikáció és vizsga-ellenőrzőlista
    ├── 01-projektstruktura.md
    ├── 02-adatbazis.md
    ├── dokumentacio.md     # ★ Teljes projektdokumentáció (felhasználói kézikönyvvel)
    ├── english-summary.md  # Angol összefoglaló, prezentációs szöveg, gyakorló kérdések
    ├── 01-projektstruktura.md … 08-teszteles.md   # szakaszonkénti magyarázatok
    ├── 10-egyszerusites.md # mi változott az egyszerűsítéskor (2026.12.01.)
    ├── frontend-learning.md, backend-learning.md, database-testing-learning.md  # tanulási útmutatók
    ├── teszteredmenyek/    # valódi tesztfuttatási kimenetek
    └── kepek/              # képernyőképek
```

## Telepítés és indítás

Előfeltételek: [Node.js 22 vagy újabb](https://nodejs.org/) és [XAMPP](https://www.apachefriends.org/) (vagy MySQL 8).

1. XAMPP Control Panel → **MySQL** indítása.
2. A projektben:

```bash
cd backend
npm install                 # függőségek telepítése
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
npm run db:reset            # adatbázis + 53 recept képekkel (a meglévő ReceptTár táblákat törli!)
npm run dev                 # fejlesztői mód, mentéskor automatikusan újraindul
# vagy: npm start
```

Ezután:

- Weboldal: <http://localhost:3000>
- Állapot-végpont: <http://localhost:3000/api/health>

Tesztfelhasználók (jelszó mindegyiknél `Jelszo123!`): `admin@example.com` (admin), `anna@example.com`, `peter@example.com`, `eszter@example.com`.
Az adatbázis phpMyAdminból is betölthető, lásd [docs/02-adatbazis.md](docs/02-adatbazis.md#telepítés-xampp-pal).

A parancsok a projekt gyökeréből is futtathatók (`npm run setup`, `npm run db:reset`, `npm start`), ezek a `backend` mappában futnak le.

### Hibaelhárítás

| Jelenség | Megoldás |
|---|---|
| „Az adatbázis hiányos vagy elavult” vagy „…még nem létezik” | `npm run db:reset` (a `backend` mappában vagy a gyökérben) |
| „Az adatbázis nem érhető el” | XAMPP-ban indítsd el a **MySQL**-t, és nézd meg a `backend/.env` `DB_*` beállításait |
| „Túl sok próbálkozás” belépéskor | várj 15 percet, vagy indítsd újra a szervert |
| `Missing script: "db:reset"` | a `backend` mappában, vagy a legfrissebb verzióval a gyökérben futtasd |

A szerver induláskor a konzolra is kiírja, ha az adatbázissal gond van.

## Tesztek

```bash
cd backend
npm test                    # egységtesztek, adatbázis nélkül is futnak
npm run test:db             # adatbázis- és API-tesztek a külön recipehub_test adatbázison
                            # (magától létrehozza, a fejlesztői adatokat nem módosítja)
npm run test:coverage       # mind a 172 teszt + kódlefedettségi jelentés (coverage/index.html)
```

Legutóbbi futtatás (2026.12.01.): **28/28 egységteszt és 144/144 adatbázis- és API-teszt sikeres,
97,8% sorlefedettség.** Részletek, tesztterv és hibajegyzék: [docs/08-teszteles.md](docs/08-teszteles.md).

## API

| Metódus | Útvonal | Leírás |
|---|---|---|
| GET | `/api/health` | A szerver és az adatbázis állapota (DB hiba esetén 503) |
| POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/logout` | Regisztráció, bejelentkezés, kijelentkezés |
| GET | `/api/auth/me` | A bejelentkezett felhasználó (vendégnél `null`) |
| GET / PUT | `/api/users/me`, `PUT /api/users/me/password` | Saját profil, jelszócsere |
| GET | `/api/users/:id` | Nyilvános profil |
| GET | `/api/recipes` | Receptek lapozással, kereséssel, szűréssel, rendezéssel |
| GET | `/api/recipes/:id` | Egy recept hozzávalókkal |
| POST | `/api/recipes` | Új recept (bejelentkezve) |
| PUT | `/api/recipes/:id` | Recept módosítása (szerző vagy admin) |
| DELETE | `/api/recipes/:id` | Recept törlése (szerző vagy admin) |
| GET | `/api/categories` | Kategóriák receptszámmal |
| POST / PUT / DELETE | `/api/categories[/:id]` | Kategóriák kezelése (admin) |
| GET | `/api/ingredients?q=` | Alapanyag-kereső (űrlap-kiegészítéshez) |
| POST | `/api/ingredients` | Új alapanyag felvétele (bejelentkezve; ha már létezik, a meglévőt adja vissza) |
| GET | `/api/recipes/by-ingredients?ids=1,2` | „Mi van itthon?” – receptek a megadott alapanyagokból, hiányzókkal |
| GET | `/api/recipes/:id?servings=3` | Recept átszámolva más adagszámra (adagkalkulátor) |
| PUT / DELETE | `/api/recipes/:id/rating` | Értékelés 1–5 (nem a saját receptre) / visszavonás |
| GET / POST | `/api/recipes/:id/comments` | Hozzászólások / új hozzászólás |
| DELETE | `/api/comments/:id` | Hozzászólás törlése (szerző vagy admin) |
| GET | `/api/favorites` | Saját kedvencek |
| POST / DELETE | `/api/favorites/:recipeId` | Kedvenc hozzáadása / eltávolítása |
| GET / POST | `/api/shopping-lists` | Bevásárlólisták / új üres lista |
| POST | `/api/shopping-lists/from-recipe` | Recept hozzávalói új vagy meglévő listára (átszámolva) |
| GET / PATCH / DELETE | `/api/shopping-lists/:id` | Lista tételekkel / átnevezés / törlés |
| POST | `/api/shopping-lists/:id/items` | Saját tétel |
| PATCH / DELETE | `/api/shopping-lists/:id/items/:itemId` | Kipipálás, módosítás / törlés |
| DELETE | `/api/shopping-lists/:id/items/checked` | Kipipált tételek törlése |
| GET | `/api/admin/users` | Felhasználók listája (admin) |
| PATCH | `/api/admin/users/:id` | Letiltás / engedélyezés (admin) |

Részletes leírás példákkal: [docs/03-rest-api.md](docs/03-rest-api.md).

Minden válasz JSON:

```json
{ "success": true, "data": { "status": "ok" } }
{ "success": false, "error": { "code": "NOT_FOUND", "message": "..." } }
```

Teljes dokumentáció: [docs/dokumentacio.md](docs/dokumentacio.md) · English summary: [docs/english-summary.md](docs/english-summary.md).

## Fejlesztési szakaszok

| Szakasz | Tartalom | Állapot |
|---|---|---|
| 0 | Követelményspecifikáció | kész |
| 1 | Projektstruktúra, Express szerver | kész |
| 2 | MySQL adatbázis | kész |
| 3 | Recept REST API | kész |
| 4 | Regisztráció, bejelentkezés | kész |
| 5 | Frontend (asztali és mobil) | kész |
| 6 | Kedvencek, értékelés, kommentek, profilok, admin | kész |
| 7 | Alapanyagkereső, adagkalkulátor, bevásárlólista | kész |
| 8 | Tesztelés és biztonság | kész |
| 9 | Dokumentáció, vizsgafelkészülés | kész |
