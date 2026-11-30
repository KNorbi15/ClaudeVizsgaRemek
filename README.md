# RecipeHub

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
│   │   ├── config/         # Beállítások (.env beolvasása)
│   │   ├── routes/         # URL → controller hozzárendelés
│   │   ├── controllers/    # HTTP réteg
│   │   ├── services/       # Üzleti logika (jogosultság, tranzakciók)
│   │   ├── models/         # SQL lekérdezések
│   │   ├── validators/     # express-validator szabályok
│   │   ├── middleware/     # Hibakezelés, jogosultság, validáció
│   │   └── utils/          # Kisebb segédek (AppError, válaszformátum)
│   ├── scripts/            # db-setup.js: adatbázis létrehozása / visszaállítása
│   └── tests/              # Jest + Supertest tesztek (integration/: adatbázist igénylő tesztek)
├── frontend/               # Statikus weboldal, a backend szolgálja ki
│   ├── index.html
│   ├── css/
│   ├── js/
│   └── assets/
├── database/               # schema.sql, seed.sql, queries.sql, dump, ER-diagram
└── docs/                   # Magyar nyelvű dokumentáció
    ├── requirements.md     # Követelményspecifikáció és vizsga-ellenőrzőlista
    ├── 01-projektstruktura.md
    ├── 02-adatbazis.md
    ├── 03-rest-api.md
    └── 04-hitelesites.md
```

## Telepítés és indítás

Előfeltételek: [Node.js 22 vagy újabb](https://nodejs.org/) és [XAMPP](https://www.apachefriends.org/) (vagy MySQL 8).

1. XAMPP Control Panel → **MySQL** indítása.
2. A projektben:

```bash
cd backend
npm install                 # függőségek telepítése
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
npm run db:reset            # adatbázis + tesztadatok (a meglévő RecipeHub táblákat törli!)
npm run dev                 # fejlesztői mód, mentéskor automatikusan újraindul
# vagy: npm start
```

Ezután:

- Weboldal: <http://localhost:3000>
- Állapot-végpont: <http://localhost:3000/api/health>

Tesztfelhasználók (jelszó mindegyiknél `Jelszo123!`): `admin@example.com` (admin), `anna@example.com`, `peter@example.com`, `eszter@example.com`.
Az adatbázis phpMyAdminból is betölthető, lásd [docs/02-adatbazis.md](docs/02-adatbazis.md#telepítés-xampp-pal).

## Tesztek

```bash
cd backend
npm test                    # egységtesztek, adatbázis nélkül is futnak
npm run test:db             # adatbázis- és API-tesztek a külön recipehub_test adatbázison
                            # (magától létrehozza, a fejlesztői adatokat nem módosítja)
```

## API

| Metódus | Útvonal | Leírás |
|---|---|---|
| GET | `/api/health` | A szerver és az adatbázis állapota (DB hiba esetén 503) |
| GET | `/api/auth/csrf` | CSRF token (adatmódosító kérésekhez `X-CSRF-Token` fejlécben kell küldeni) |
| POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/logout` | Regisztráció, bejelentkezés, kijelentkezés |
| GET | `/api/auth/me` | A bejelentkezett felhasználó |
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

Részletes leírás példákkal: [docs/03-rest-api.md](docs/03-rest-api.md).

Minden válasz JSON:

```json
{ "success": true, "data": { "status": "ok" } }
{ "success": false, "error": { "code": "NOT_FOUND", "message": "..." } }
```

A tervezett összes végpont listája: [docs/requirements.md](docs/requirements.md#7-api-modulok-rest-json).

## Fejlesztési szakaszok

| Szakasz | Tartalom | Állapot |
|---|---|---|
| 0 | Követelményspecifikáció | kész |
| 1 | Projektstruktúra, Express szerver | kész |
| 2 | MySQL adatbázis | kész |
| 3 | Recept REST API | kész |
| 4 | Regisztráció, bejelentkezés | kész |
| 5 | Frontend | következik |
| 6 | Kedvencek, értékelés, kommentek | |
| 7 | Alapanyagkereső, adagkalkulátor, bevásárlólista | |
| 8 | Tesztelés és biztonság | |
| 9 | Dokumentáció, vizsgafelkészülés | |
