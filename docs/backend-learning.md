# Backend tanulási útmutató

> Kinek szól? Annak a csapattagnak, aki a vizsgán a szervert, a REST API-t és a biztonságot mutatja be.
> Cél: egy tetszőleges végpontról el tudd mondani, milyen fájlokon megy át a kérés, és mi történik bennük.

## 1. Olvasási sorrend

| # | Fájl | Mit tanulsz belőle? | Idő |
|---|---|---|---|
| 1 | `backend/src/server.js`, `app.js` | indítás, middleware-ek sorrendje | 15 perc |
| 2 | `src/config/index.js`, `config/db.js` | `.env` beolvasása, kapcsolatkészlet (pool), tranzakció | 15 perc |
| 3 | `src/routes/index.js`, `routes/recipe.routes.js` | URL → middleware-ek → controller | 10 perc |
| 4 | `src/validators/recipe.validators.js`, `middleware/validate.js` | bemenet ellenőrzése, `req.validated` | 20 perc |
| 5 | `src/controllers/recipe.controller.js` | HTTP réteg | 10 perc |
| 6 | `src/services/recipe.service.js` | üzleti logika, jogosultság, tranzakció | 25 perc |
| 7 | `src/models/recipe.model.js` | SQL lekérdezések, paraméterezés | 30 perc |
| 8 | `src/middleware/errorHandler.js`, `utils/AppError.js` | egységes hibakezelés | 10 perc |
| 9 | `src/services/auth.service.js`, `middleware/currentUser.js`, `middleware/csrf.js` | belépés, munkamenet, CSRF | 40 perc |

## 2. Egy kérés útja – végig egy példán

**`PUT /api/recipes/5`** (Anna módosítja a saját receptjét)

```
app.js           helmet → express.json → cookieParser → ensureCsrfCookie
                 → verifyCsrf (/api) → currentUser (/api) → apiRoutes
routes           router.put('/:id', requireAuth, rules.updateRecipe, validate, controller.update)
middleware       requireAuth: van req.user? ha nincs → 401
validators       id pozitív egész? cím 3–150 karakter? van legalább egy hozzávaló? …
validate.js      hiba → 400 VALIDATION_ERROR mezőnként; különben req.validated = tiszta adat
controller       const { id, ...data } = req.validated; recipeService.updateRecipe(req.user, id, data)
service          létezik? (404) a sajátja vagy admin? (403) létezik a kategória? (400)
                 tranzakció: recept frissítése + hozzávalók cseréje
model            UPDATE recipes SET … WHERE id = ?   (paraméterezett)
controller       sendSuccess(res, recipe)  → 200 { success: true, data: {…} }
```

Ha bárhol `throw new AppError(…)` történik, az Express 5 a hibát a központi `errorHandler`-hez viszi,
ami egységes JSON hibát küld. Ezért nincs `try/catch` minden controllerben.

## 3. A legfontosabb fogalmak

### 3.1 Middleware
Egy függvény `(req, res, next)` paraméterekkel, ami a kérés útján fut. Vagy továbbengedi (`next()`),
vagy hibát ad tovább (`next(error)`), vagy maga válaszol. Példa (`middleware/auth.js`):

```js
function requireAuth(req, res, next) {
  if (!req.user) {
    return next(new AppError(401, 'UNAUTHENTICATED', 'A művelethez be kell jelentkezni.'));
  }
  next();
}
```

### 3.2 Rétegek és felelősségek
| Réteg | Feladat | Mit NEM csinál? |
|---|---|---|
| route | URL + HTTP metódus → middleware-ek és controller | nincs benne logika |
| validator | a bemenet formája helyes-e | nem nézi az adatbázist |
| controller | `req`-ből adat ki, service hívás, válasz küldése | nem ír SQL-t |
| service | üzleti szabályok (ki módosíthat, mi létezik), tranzakciók | nem tud a `req`/`res`-ről |
| model | SQL lekérdezés, sorok átalakítása objektummá | nem dönt jogosultságról |

Előny: minden réteg önállóan érthető és tesztelhető, és ha pl. adatbázist cserélnénk, csak a modellek változnának.

### 3.3 REST és HTTP
- **Erőforrás** = főnév az URL-ben: `/recipes`, `/recipes/5/comments`.
- **Művelet** = HTTP metódus: `GET` (olvas), `POST` (létrehoz), `PUT` (teljes csere), `PATCH` (részleges módosítás), `DELETE`.
- **Státuszkód** mondja meg az eredményt: 200, 201 (+ `Location` fejléc), 204, 400, 401, 403, 404, 409, 413, 429, 500.
- **Állapotmentes:** minden kérés magában hordozza, ki küldi (cookie), a szerver nem „emlékszik” a kérések között.

### 3.4 Validáció (express-validator)
```js
body('title').isString().trim().isLength({ min: 3, max: 150 }).withMessage('A cím 3–150 karakter hosszú legyen.'),
```
A `validate` middleware a `matchedData(req)`-val csak az ellenőrzött mezőket teszi a `req.validated`-be.
Ha valaki egy plusz `"role": "admin"` vagy `"userId": 1` mezőt küld, az **egyszerűen eltűnik**
(ez véd a „mass assignment” támadás ellen).

### 3.5 Paraméterezett SQL
```js
await pool.query('SELECT * FROM recipes WHERE id = ?', [id]);
```
A `?` helyére a mysql2 biztonságosan, escape-elve teszi be az értéket. **Soha** nem fűzünk felhasználói
adatot az SQL szövegébe (`'… WHERE id = ' + id` – ez SQL injection-höz vezetne). A rendezésnél
(`ORDER BY`) nem lehet `?`-t használni, ezért ott egy engedélyezett listából választunk (`ORDER_BY` objektum).

### 3.6 Tranzakció (`withTransaction`)
Ha egy művelet több SQL utasításból áll (recept + hozzávalói), vagy mind sikerül (`COMMIT`), vagy
egyik sem (`ROLLBACK`). Így nem maradhat recept hozzávalók nélkül egy hiba miatt.

### 3.7 Hitelesítés és munkamenet
1. **Regisztráció:** `bcrypt.hash(jelszó, 10)` → csak a hash kerül az adatbázisba.
2. **Belépés:** `bcrypt.compare` → ha jó, véletlen 32 bájtos token készül (`crypto.randomBytes`).
3. A token a böngészőbe `HttpOnly` cookie-ban megy (JavaScript nem olvashatja), az adatbázisba
   pedig csak a **SHA-256 hash-e** (ha ellopnák az adatbázist, a tokenekkel akkor sem lehetne belépni).
4. Minden kérésnél a `currentUser` middleware a cookie-ból kikeresi a felhasználót → `req.user`.
5. **Kijelentkezés / letiltás / jelszócsere:** a munkamenet-sor törlődik, a cookie érvénytelen lesz.

### 3.8 CSRF (double-submit cookie)
Egy idegen oldal rávehetné a böngészőt, hogy a felhasználó cookie-jával küldjön kérést. Ezért minden
adatmódosító kérésnél a frontendnek a `rh_csrf` cookie értékét az `X-CSRF-Token` fejlécben is el kell
küldenie. Idegen oldal a cookie-t nem tudja kiolvasni, így a fejlécet sem tudja beállítani → `403 CSRF_INVALID`.

### 3.9 Egységes hibakezelés
```js
throw new AppError(404, 'RECIPE_NOT_FOUND', 'A recept nem található.');
// → { "success": false, "error": { "code": "RECIPE_NOT_FOUND", "message": "A recept nem található." } }
```
Váratlan hibánál (pl. elírás a kódban) a kliens csak `500 INTERNAL_ERROR` „Váratlan szerverhiba” üzenetet kap,
a részletek csak a szerver naplójába kerülnek.

## 4. Gyakorló feladatok

1. Indítsd el a szervert (`npm run dev`), és nyisd meg a <http://localhost:3000/api/recipes?q=leves> címet. Azonosítsd a válasz részeit.
2. Keresd meg, hol dől el, hogy a saját receptet nem lehet értékelni. Melyik rétegben van, és miért ott?
3. Adj hozzá egy új rendezési módot (pl. legtöbb hozzászólás): validátor (`SORTS`) + model (`ORDER_BY`). Írj hozzá tesztet.
4. Küldj Postmanból vagy Thunder Clientből `POST /api/recipes` kérést CSRF fejléc nélkül. Mit kapsz, és melyik middleware dobta?
5. Írj egy rossz SQL-t szándékosan egy modellbe, és nézd meg, mit lát a kliens és mit a szerver konzolja.

## 5. Ellenőrző kérdések (vizsgára)

1. Mi az Express middleware? Mondj három példát a projektből!
2. Miért vannak külön a route, controller, service és model rétegek?
3. Mi a REST? Mi a különbség a `PUT` és a `PATCH` között?
4. Mi a különbség a 401 és a 403 között? Mikor adtok 404-et 403 helyett?
5. Hogyan tároljátok a jelszavakat? Miért nem elég a sima SHA-256 jelszóhoz, és miért elég a tokenhez?
6. Mi az SQL injection, és hogyan véd ellene a paraméterezett lekérdezés?
7. Mi a CSRF, és hogyan működik a double-submit cookie?
8. Mi az adatbázis-tranzakció? Hol használjátok?
9. Mi történik, ha valaki 1000-szer próbál belépni egy perc alatt?
10. *(angolul)* What is a REST API? Give an example from your project.
11. *(angolul)* How do you make sure that users can only edit their own recipes?
