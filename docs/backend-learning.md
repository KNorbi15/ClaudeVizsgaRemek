# Backend tanulási útmutató

> Kinek szól? Annak a csapattagnak, aki a vizsgán a szervert, a REST API-t és a biztonságot mutatja be.
> Cél: egy tetszőleges végpontról el tudd mondani, milyen fájlokon megy át a kérés, és mi történik benne.

A backend ugyanúgy épül fel, mint az iskolai Express feladatok (pl. a járműnyilvántartó `kozep.js` +
`validation.js`). A különbség csak annyi, hogy az adatok nem egy tömbben, hanem MySQL adatbázisban vannak.

| Suliban | Nálunk |
|---|---|
| `server.js`: `app.use("/kozep", penz)` | `src/app.js`: `app.use('/api/recipes', require('./routes/receptek'))` |
| `muveletek/kozep.js`: router + végpontok | `src/routes/*.js`: témánként egy router fájl |
| `muveletek/validation.js`: szabálylisták + `validate` | `src/validation/*.js` + `src/middleware/validate.js` |
| `findItem` middleware (404 vagy `req.item`) | `keresRecept` (`req.recept`), `keresTetel` (`req.tetel`) |
| `let adatok = [...]` tömb | MySQL táblák, `pool.query('SELECT …')` |
| `res.status(404).json({ message })` | `hiba(res, 404, 'RECIPE_NOT_FOUND', 'A recept nem található.')` |

## 1. Olvasási sorrend

| # | Fájl | Mit tanulsz belőle? | Idő |
|---|---|---|---|
| 1 | `backend/src/server.js`, `src/app.js` | indítás, middleware-ek sorrendje, melyik URL melyik fájlhoz tartozik | 15 perc |
| 2 | `src/config.js`, `src/db.js` | `.env` beolvasása, kapcsolat az adatbázishoz (pool) | 10 perc |
| 3 | `src/routes/kategoriak.js` | a legegyszerűbb teljes CRUD: GET, POST, PUT, DELETE | 15 perc |
| 4 | `src/validation/kategoriak.js`, `src/middleware/validate.js` | bemenet ellenőrzése, 400-as hiba | 15 perc |
| 5 | `src/routes/receptek.js`, `src/receptAdatok.js` | keresés, szűrés, `keresRecept`, tranzakció | 40 perc |
| 6 | `src/middleware/jogosultsag.js`, `src/middleware/felhasznalo.js` | ki van bejelentkezve, ki mit tehet | 15 perc |
| 7 | `src/routes/auth.js` | regisztráció, belépés, cookie, bcrypt | 25 perc |
| 8 | `src/middleware/hibakezelo.js`, `src/segedek.js` | 404, váratlan hibák, közös kis függvények | 10 perc |
| 9 | `src/routes/bevasarlolista.js` | bevásárlólista, `keresTetel` | 15 perc |

## 2. Egy kérés útja – végig egy példán

**`PUT /api/recipes/5`** (Anna módosítja a saját receptjét)

```
app.js            helmet → express.json → cookieParser → betoltFelhasznalo (req.user)
                  → app.use('/api/recipes', receptek router)
routes/receptek   router.put('/:id', csakBejelentkezve, idValidation, keresRecept, receptValidation, async (req, res) => {…})
  csakBejelentkezve   van req.user? ha nincs → 401
  idValidation        az :id pozitív egész szám? ha nem → 400
  keresRecept         van ilyen recept? ha nincs → 404, ha van → req.recept
  receptValidation    cím 3–150 karakter? van legalább egy hozzávaló? … a végén a validate → 400 vagy tovább
  a kezelő            a sajátja vagy admin? (403)  létezik a kategória? (400)
                      receptMentese(): UPDATE recipes … + hozzávalók cseréje tranzakcióban
                      res.json({ success: true, data: recept })  → 200
```

Ha egy SQL utasítás váratlanul hibát dob, az Express 5 a hibát magától a `hibakezelo`-höz viszi
(`middleware/hibakezelo.js`), ami egységes JSON hibát küld. Ezért nem kell minden végpontba `try/catch`.

## 3. A legfontosabb fogalmak

### 3.1 Middleware
Egy függvény `(req, res, next)` paraméterekkel, ami a kérés útján fut. Vagy továbbengedi (`next()`),
vagy maga válaszol (pl. hibával). Pont olyan, mint a suliban a `findItem`:

```js
// src/receptAdatok.js
async function keresRecept(req, res, next) {
  const [sorok] = await pool.query('SELECT id, user_id, servings, title FROM recipes WHERE id = ?', [req.params.id]);
  if (sorok.length === 0) {
    return hiba(res, 404, 'RECIPE_NOT_FOUND', 'A recept nem található.');
  }
  req.recept = sorok[0];
  next();
}
```

### 3.2 Router fájlok
Minden témának egy fájlja van a `src/routes` mappában (receptek, kategóriák, kedvencek, listák…).
Egy fájlban: `const router = express.Router();`, a végpontok `router.get(...)`, `router.post(...)` stb.,
a végén `module.exports = router;`. A végpont utolsó paramétere egy `async (req, res) => { ... }` függvény,
amiben az SQL lekérdezés és a válasz küldése van.

Ami több fájlban is kell, az külön van:
- `src/receptAdatok.js` – a recept lekérdezése és átalakítása (receptek, kedvencek, bevásárlólista is használja);
- `src/segedek.js` – kis segédfüggvények: `hiba()`, lapozás, adagkalkulátor, token.

### 3.3 REST és HTTP
- **Erőforrás** = főnév az URL-ben: `/recipes`, `/recipes/5/comments`.
- **Művelet** = HTTP metódus: `GET` (olvas), `POST` (létrehoz), `PUT` (teljes csere), `PATCH` (részleges módosítás), `DELETE`.
- **Státuszkód** mondja meg az eredményt: 200, 201 (+ `Location` fejléc), 204, 400, 401, 403, 404, 409, 413, 429, 500.
- **Állapotmentes:** minden kérés magában hordozza, ki küldi (cookie), a szerver nem „emlékszik” a kérések között.

### 3.4 Validáció (express-validator)
Ugyanúgy, mint a suliban: szabálylista, a végén a `validate` middleware.

```js
// src/validation/kategoriak.js
const kategoriaValidation = [
  body('name').isString().trim().isLength({ min: 2, max: 50 }).withMessage('A név 2–50 karakter hosszú legyen.'),
  ...
  validate,
];
```
Ha valaki egy plusz `"role": "admin"` mezőt küld, az nem számít, mert a végpont csak a neki kellő
mezőket veszi ki a `req.body`-ból (pl. `const { displayName, bio } = req.body;`).

A query paramétereket (`?page=2`) az Express 5 nem engedi átírni, ezért azokat a végpontban
alakítjuk számmá: `Number(req.query.page) || 1`.

### 3.5 Paraméterezett SQL
```js
await pool.query('SELECT * FROM recipes WHERE id = ?', [id]);
```
A `?` helyére a mysql2 biztonságosan, escape-elve teszi be az értéket. **Soha** nem fűzünk felhasználói
adatot az SQL szövegébe (`'… WHERE id = ' + id` – ez SQL injection-höz vezetne). A rendezésnél
(`ORDER BY`) nem lehet `?`-t használni, ezért ott egy engedélyezett listából választunk (`RENDEZES` objektum).

### 3.6 Tranzakció
Ha egy művelet több SQL utasításból áll (recept + hozzávalói), vagy mind sikerül (`commit`), vagy
egyik sem (`rollback`). Így nem maradhat recept hozzávalók nélkül egy hiba miatt:

```js
const kapcsolat = await pool.getConnection();
try {
  await kapcsolat.beginTransaction();
  // ... INSERT INTO recipes ..., INSERT INTO recipe_ingredients ...
  await kapcsolat.commit();
} catch (err) {
  await kapcsolat.rollback();
  throw err;
} finally {
  kapcsolat.release();
}
```

### 3.7 Hitelesítés és munkamenet
1. **Regisztráció:** `bcrypt.hash(jelszó, 10)` → csak a hash kerül az adatbázisba.
2. **Belépés:** `bcrypt.compare` → ha jó, véletlen token készül (`crypto.randomBytes`).
3. A token a böngészőbe `HttpOnly` cookie-ban megy (JavaScript nem olvashatja), az adatbázisba
   (`users.session_token`) pedig csak a **SHA-256 hash-e** (ha ellopnák az adatbázist, a tokenekkel akkor sem lehetne belépni).
4. Minden kérésnél a `betoltFelhasznalo` middleware a cookie-ból kikeresi a felhasználót → `req.user`.
5. **Kijelentkezés / letiltás:** a `users.session_token` NULL lesz, a cookie érvénytelen. Új belépéskor a régi token felülíródik (egyszerre egy munkamenet).

### 3.8 CSRF (más oldalról indított kérés) elleni védelem
Egy idegen weboldal megpróbálhatná, hogy a felhasználó böngészője az ő cookie-jával küldjön kérést hozzánk.
Ez ellen a munkamenet-cookie **`SameSite=Strict`** beállítása véd: a böngésző csak akkor küldi el a cookie-t,
ha a kérés a mi oldalunkról indul. Idegen oldalról érkező kérés így vendégként fut, és a védett
végpontok 401-et adnak. (Egy sor a `routes/auth.js` fájlban, a cookie beállításánál.)

### 3.9 Egységes hibakezelés
```js
return hiba(res, 404, 'RECIPE_NOT_FOUND', 'A recept nem található.');
// → { "success": false, "error": { "code": "RECIPE_NOT_FOUND", "message": "A recept nem található." } }
```
Váratlan hibánál (pl. elírás a kódban) a böngésző csak `500 INTERNAL_ERROR` „Váratlan szerverhiba” üzenetet kap,
a részletek csak a szerver konzoljára kerülnek.

## 4. Gyakorló feladatok

1. Indítsd el a szervert (`npm run dev`), és nyisd meg a <http://localhost:3000/api/recipes?q=leves> címet. Azonosítsd a válasz részeit.
2. Keresd meg, hol dől el, hogy a saját receptet nem lehet értékelni (`routes/receptek.js`, `/:id/rating`).
3. Adj hozzá egy új rendezési módot (pl. legtöbb hozzászólás): `validation/receptek.js` (`RENDEZESEK`) + `routes/receptek.js` (`RENDEZES`). Írj hozzá tesztet.
4. Küldj Postmanból vagy Thunder Clientből `POST /api/recipes` kérést bejelentkezés nélkül. Mit kapsz, és melyik middleware válaszolt?
5. Írj egy rossz SQL-t szándékosan egy végpontba, és nézd meg, mit lát a böngésző és mit a szerver konzolja.

## 5. Ellenőrző kérdések (vizsgára)

1. Mi az Express middleware? Mondj három példát a projektből!
2. Hogyan épül fel egy router fájl? Mit csinál a `keresRecept`?
3. Mi a REST? Mi a különbség a `PUT` és a `PATCH` között?
4. Mi a különbség a 401 és a 403 között? Mikor adtok 404-et 403 helyett?
5. Hogyan tároljátok a jelszavakat? Miért nem elég a sima SHA-256 jelszóhoz, és miért elég a tokenhez?
6. Mi az SQL injection, és hogyan véd ellene a paraméterezett lekérdezés?
7. Mi a CSRF, és hogyan véd ellene a `SameSite=Strict` cookie?
8. Mi az adatbázis-tranzakció? Hol használjátok?
9. Mi történik, ha valaki 1000-szer próbál belépni egy perc alatt?
10. *(angolul)* What is a REST API? Give an example from your project.
11. *(angolul)* How do you make sure that users can only edit their own recipes?
