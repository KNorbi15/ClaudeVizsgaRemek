# RecipeHub

*Your recipes. Your kitchen. Your inspiration.*

Reszponzív receptmegosztó webalkalmazás – a Szoftverfejlesztő és -tesztelő szakma háromfős vizsgaremeke.

| Réteg | Technológia |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js 22+, Express 5 |
| Adatbázis | MySQL (mysql2/promise) – a 2. szakasztól |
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
│   │   ├── services/       # Üzleti logika (3. szakasztól)
│   │   ├── models/         # SQL lekérdezések (2–3. szakasztól)
│   │   ├── middleware/     # Hibakezelés, később hitelesítés, validáció
│   │   └── utils/          # Kisebb segédek (AppError, válaszformátum)
│   └── tests/              # Jest + Supertest tesztek
├── frontend/               # Statikus weboldal, a backend szolgálja ki
│   ├── index.html
│   ├── css/
│   ├── js/
│   └── assets/
├── database/               # schema.sql, seed.sql, diagram (2. szakasztól)
└── docs/                   # Magyar nyelvű dokumentáció
    ├── requirements.md     # Követelményspecifikáció és vizsga-ellenőrzőlista
    └── 01-projektstruktura.md
```

## Telepítés és indítás

Előfeltétel: [Node.js 22 vagy újabb](https://nodejs.org/) (a MySQL a 2. szakasztól kell).

```bash
cd backend
npm install                 # függőségek telepítése
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
npm run dev                 # fejlesztői mód, mentéskor automatikusan újraindul
# vagy: npm start
```

Ezután:

- Weboldal: <http://localhost:3000>
- Állapot-végpont: <http://localhost:3000/api/health>

## Tesztek

```bash
cd backend
npm test
```

## API

| Metódus | Útvonal | Leírás |
|---|---|---|
| GET | `/api/health` | A szerver állapota |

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
| 2 | MySQL adatbázis | következik |
| 3 | Recept REST API | |
| 4 | Regisztráció, bejelentkezés | |
| 5 | Frontend | |
| 6 | Kedvencek, értékelés, kommentek | |
| 7 | Alapanyagkereső, adagkalkulátor, bevásárlólista | |
| 8 | Tesztelés és biztonság | |
| 9 | Dokumentáció, vizsgafelkészülés | |
