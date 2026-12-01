# 3. szakasz – Recept REST API (magyarázat a csapatnak)

> **Frissítés (2026.12.01.):** a backendet a csapat tudásszintjéhez egyszerűsítettük, az iskolai
> Express feladatok mintájára (témánként egy router fájl, külön validation fájl, `findItem`-szerű
> middleware). A régi `controllers/`, `services/`, `models/`, `utils/` mappák megszűntek.
> Részletesen: [backend-learning.md](backend-learning.md).

Ebben a szakaszban elkészült a receptek, kategóriák és alapanyagok REST API-ja:
listázás lapozással, keresés, szűrés, rendezés, létrehozás, módosítás, törlés,
szerveroldali validációval és jogosultság-ellenőrzéssel.

## Végpontok

| Metódus | Útvonal | Ki hívhatja? | Válasz |
|---|---|---|---|
| GET | `/api/recipes` | bárki | 200 – receptlista + lapozás |
| GET | `/api/recipes/:id` | bárki | 200 – recept hozzávalókkal / 404 |
| POST | `/api/recipes` | bejelentkezett | 201 – az új recept / 400 / 401 |
| PUT | `/api/recipes/:id` | a szerző vagy admin | 200 / 400 / 401 / 403 / 404 |
| DELETE | `/api/recipes/:id` | a szerző vagy admin | 204 / 401 / 403 / 404 |
| GET | `/api/categories` | bárki | 200 – kategóriák receptszámmal |
| POST | `/api/categories` | admin | 201 / 400 / 409 (foglalt név) |
| PUT | `/api/categories/:id` | admin | 200 / 404 / 409 |
| DELETE | `/api/categories/:id` | admin | 204 / 404 / 409 (van hozzá recept) |
| GET | `/api/ingredients?q=&limit=` | bárki | 200 – alapanyagok név szerint (űrlap-kiegészítéshez) |
| POST | `/api/ingredients` | bejelentkezett | 201 – új alapanyag; 200 – ha ilyen nevű már van (nem lesz duplikátum) |

### Lekérdezési paraméterek: `GET /api/recipes`

| Paraméter | Jelentés | Példa |
|---|---|---|
| `page` | oldalszám (1-től) | `page=2` |
| `limit` | elemek oldalanként (1–50, alap: 12) | `limit=6` |
| `q` | keresés a címben és a leírásban | `q=paprika` |
| `category` | kategória azonosító | `category=6` |
| `difficulty` | `easy`, `medium`, `hard` | `difficulty=easy` |
| `maxTime` | legfeljebb ennyi perc összesen | `maxTime=30` |
| `author` | szerző azonosító (pl. „saját receptjeim”) | `author=2` |
| `sort` | `newest` (alap), `oldest`, `rating`, `time`, `title` | `sort=rating` |

Példa: `GET /api/recipes?q=csirke&maxTime=60&sort=rating&page=1`

### Példa válasz (lista)

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "title": "Gulyásleves",
        "description": "Klasszikus, laktató magyar gulyásleves…",
        "steps": ["A hagymát apróra vágjuk…", "…"],
        "prepTimeMinutes": 25, "cookTimeMinutes": 120, "totalTimeMinutes": 145,
        "servings": 6, "difficulty": "medium", "imageUrl": null,
        "category": { "id": 1, "name": "Leves", "slug": "leves" },
        "author": { "id": 2, "username": "kovacsanna", "displayName": "Kovács Anna" },
        "rating": { "average": 4.7, "count": 3 },
        "favoriteCount": 2,
        "createdAt": "2026-09-01T10:00:00.000Z",
        "updatedAt": "2026-09-01T10:00:00.000Z"
      }
    ],
    "pagination": { "page": 1, "limit": 12, "totalItems": 8, "totalPages": 1 }
  }
}
```

A `GET /api/recipes/:id` ugyanezt adja egy receptre, kiegészítve az `ingredients` tömbbel:
`[{ "id": 3, "name": "marhalábszár", "quantity": 600, "unit": "g", "note": "kockára vágva" }]`.

### Példa kéréstörzs: `POST /api/recipes` és `PUT /api/recipes/:id`

```json
{
  "title": "Rántott gomba",
  "description": "Ropogós rántott csiperkegomba tartármártással.",
  "categoryId": 2,
  "prepTimeMinutes": 15,
  "cookTimeMinutes": 20,
  "servings": 2,
  "difficulty": "easy",
  "imageUrl": null,
  "steps": ["A gombát megtisztítjuk.", "Bepanírozzuk.", "Kisütjük."],
  "ingredients": [
    { "name": "csiperkegomba", "quantity": 500, "unit": "g" },
    { "name": "só", "quantity": null, "note": "ízlés szerint" }
  ]
}
```

- A hozzávalókat **név szerint** kell megadni. Ha az alapanyag már létezik, újrahasználjuk, ha nem, felvesszük.
- A PUT a **teljes** receptet cseréli (a hozzávalókat is), ezért minden mezőt el kell küldeni.
- A szerzőt nem lehet a törzsben megadni: mindig a bejelentkezett felhasználó lesz.

### Példa hibaválasz (400)

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Hibás bemeneti adatok.",
    "details": [
      { "field": "title", "message": "A cím 3–150 karakter hosszú legyen." },
      { "field": "ingredients[0].quantity", "message": "A mennyiség pozitív szám legyen…" }
    ]
  }
}
```

A frontend a `details` alapján mezőnként tudja kiírni a hibát az űrlapon.

## Egy kérés útja a szerveren

Egy kérés így halad végig (példa: `PUT /api/recipes/1`). A felépítés ugyanaz, mint az iskolai
Express feladatokban (router + validation + `findItem` middleware):

```
app.js                 app.use('/api/recipes', require('./routes/receptek'))
routes/receptek.js     router.put('/:id', csakBejelentkezve, idValidation, keresRecept, receptValidation, async (req, res) => {…})
  │ csakBejelentkezve  be van jelentkezve? ha nem → 401
  │ idValidation       az :id pozitív egész szám? ha nem → 400
  │ keresRecept        létezik a recept? ha nem → 404, ha igen → req.recept
  │ receptValidation   express-validator szabályok minden mezőre, a végén a validate → 400 vagy tovább
  ▼
async (req, res)       a sajátja-e (403)? létezik-e a kategória (400)?
                       tranzakció: recept + hozzávalók együtt mentődnek (UPDATE … WHERE id = ?)
                       res.json({ success: true, data: recept })
```

Egy végpont kódja így egy helyen van: a router fájlban látszik az URL, a middleware-ek sora és maga
az SQL lekérdezés is.

## Fontos megoldások

### Validáció (`validation/`, `middleware/validate.js`)
- Minden bemenetet a szerver ellenőriz, akkor is, ha a frontend már ellenőrizte (a kérést bárki elküldheti Postmanből is).
- A `toInt()`, `toFloat()`, `trim()`, `toLowerCase()` át is alakítja a `req.body` adatait.
- A végpont csak a neki kellő mezőket veszi ki a `req.body`-ból, ezért nem lehet például
  `userId`-t vagy `role`-t „becsempészni” a kérésbe (*mass assignment* elleni védelem).

### Jogosultság (`middleware/jogosultsag.js`)
- `csakBejelentkezve`: bejelentkezés nélkül 401.
- `csakAdmin`: nem admin felhasználónak 403.
- `modosithatja(user, szerzoId)`: receptet csak a szerzője vagy admin módosíthat/törölhet, különben 403.
- **401 vs. 403:** 401 = „nem tudjuk, ki vagy”, 403 = „tudjuk, ki vagy, de ehhez nincs jogod”.
- A bejelentkezett felhasználót a `middleware/felhasznalo.js` tölti a `req.user`-be a munkamenet-cookie
  alapján (részletesen: [04-hitelesites.md](04-hitelesites.md)).

### Tranzakció
Egy recept mentése több SQL utasítás: a recept sora, majd minden hozzávaló. Ha a harmadik
hozzávalónál hiba történne, félkész recept maradna az adatbázisban. A tranzakció ezt
megakadályozza: hiba esetén `rollback`, és minden visszaáll (`receptMentese()` a `routes/receptek.js`-ben).

### Biztonságos SQL
- Minden érték `?` paraméterként kerül az SQL-be.
- A rendezés oszlopát nem lehet paraméterezni, ezért a felhasználó csak egy kulcsot küld (`sort=rating`),
  és mi választjuk ki hozzá az SQL részletet egy fix listából (`RENDEZES` objektum).
- Keresésnél a `%` és `_` karaktert levédjük (`likeVedelem()` a `segedek.js`-ben), hogy szó szerint keressen.

### Adatbázis-hibák fordítása
A kategóriáknál a MySQL hibakódokat érthető válaszra fordítjuk:
`ER_DUP_ENTRY` → 409 „már létezik”, `ER_ROW_IS_REFERENCED_2` → 409 „receptek tartoznak hozzá”.

### HTTP státuszkódok
200 OK · 201 Created (+ `Location` fejléc) · 204 No Content (törlés) · 400 hibás adat ·
401 nincs bejelentkezve · 403 nincs jog · 404 nem található · 409 ütközés · 503 adatbázis nem elérhető.

## Tesztelés

| Parancs | Mit futtat? | Eredmény (2026.11.30.) |
|---|---|---|
| `npm test` | egységtesztek (health, hibakezelés, jogosultság), adatbázis nélkül | 16/16 sikeres |
| `npm run test:db` | adatbázis- és API-integrációs tesztek a `recipehub_test` adatbázison | 52/52 sikeres |

Az integrációs tesztek minden fájl elején újratöltik a `recipehub_test` adatbázist, így a fejlesztéshez
használt `recipehub` adatbázist nem módosítják. Amíg nincs valódi bejelentkezés, a tesztek egy
teszt-segéddel (`tests/helpers/auth.js`) szimulálják a bejelentkezett felhasználót; ez csak a tesztekben
létezik, az éles kódban nincs.

A tesztek többek között ellenőrzik: lapozás, keresés, minden szűrő és rendezés, 404, hibás paraméterek,
401/403 minden írási műveletnél, admin jogok, a szerző nem írható felül, duplikált hozzávaló,
nem létező kategória, sikertelen módosítás után semmi sem változik, SQL injection kísérlet az azonosítóban,
és hogy a HTML-t tartalmazó szöveg nem fut le, hanem szövegként tárolódik.

### Kipróbálás Postmannel vagy böngészővel

1. `npm run db:reset`, majd `npm run dev`
2. Böngészőben: <http://localhost:3000/api/recipes?sort=rating> és <http://localhost:3000/api/recipes/1>
3. Az írási műveletekhez (POST/PUT/DELETE) be kell jelentkezni, lásd
   [04-hitelesites.md](04-hitelesites.md#kipróbálás-postmannel).

## Lehetséges vizsgakérdések

1. Mi a REST? Mit jelent, hogy a receptek egy „erőforrás”, és hogyan felelnek meg a HTTP metódusok a CRUD műveleteknek?
2. Mi a különbség a PUT és a PATCH között? Miért PUT-ot használtatok?
3. Mi a különbség a 401 és a 403 között?
4. Miért kell szerveroldalon is validálni, ha a frontend már ellenőrzi az űrlapot?
5. Mire jó a tranzakció a recept mentésénél?
6. Hogyan védekeztek az SQL injection ellen? Miért nem lehet a rendezés oszlopát `?`-lel átadni?
7. Hogyan működik a lapozás (`LIMIT`, `OFFSET`)? Hogyan számoljátok ki az oldalak számát?
8. Mit csinál a `keresRecept` middleware, és miért van a végpont előtt?
9. *(angolul)* What happens when a user tries to delete someone else's recipe?
