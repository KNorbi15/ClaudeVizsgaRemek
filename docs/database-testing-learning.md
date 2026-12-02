# Adatbázis és tesztelés – tanulási útmutató

> Kinek szól? Annak a csapattagnak, aki a vizsgán az adatbázist és a tesztelést mutatja be.
> Cél: el tudd magyarázni a táblák kapcsolatait az ER-diagramon, meg tudj írni egy JOIN-os lekérdezést,
> és be tudd mutatni, hogyan bizonyítják a tesztek, hogy a program jól működik.

## 1. Olvasási sorrend

| # | Fájl | Mit tanulsz belőle? | Idő |
|---|---|---|---|
| 1 | `database/er-diagram.png` | a 8 tábla és a 9 kapcsolat egy képen | 15 perc |
| 2 | `database/schema.sql` | `CREATE TABLE`, kulcsok, indexek, megszorítások (megjegyzésekkel) | 45 perc |
| 3 | `database/seed.sql` | tesztadatok, a beszúrás sorrendje | 15 perc |
| 4 | `database/queries.sql` | 9 példalekérdezés (JOIN, GROUP BY, allekérdezés) | 30 perc |
| 5 | `docs/02-adatbazis.md` | magyarázat táblánként | 20 perc |
| 6 | `backend/tests/integration/database.test.js` | a megszorítások tesztjei | 20 perc |
| 7 | `backend/tests/integration/recipes.api.test.js` | API-tesztek felépítése | 30 perc |
| 8 | `docs/08-teszteles.md` | tesztterv, tesztesetek, hibajegyzék | 30 perc |

## 2. Adatbázis – a legfontosabb fogalmak

### 2.1 Kapcsolattípusok a ReceptTárban
| Típus | Példa | Megvalósítás |
|---|---|---|
| 1:N | egy felhasználónak sok receptje van | `recipes.user_id` → `users.id` idegen kulcs |
| 1:N | egy kategóriában sok recept | `recipes.category_id` → `categories.id` |
| N:M | egy receptben sok alapanyag, egy alapanyag sok receptben | **kapcsolótábla**: `recipe_ingredients (recipe_id, ingredient_id, quantity, unit)` |
| N:M | felhasználó ↔ kedvenc receptek | `favorites (user_id, recipe_id)` |
| N:M + adat | felhasználó ↔ véleményezett receptek | `reviews (user_id, recipe_id, score, body)` |
| 1:N | egy felhasználónak sok bevásárlólista-tétele van | `shopping_items.user_id` → `users.id` |

### 2.2 Kulcsok és megszorítások – példa a `reviews` táblán
```sql
CREATE TABLE reviews (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id     INT UNSIGNED NOT NULL,
  recipe_id   INT UNSIGNED NOT NULL,
  score       TINYINT UNSIGNED NULL,                 -- NULL = csak hozzászólt
  body        VARCHAR(1000) NULL,                    -- NULL = csak értékelt
  PRIMARY KEY (id),
  UNIQUE KEY uq_reviews_user_recipe (user_id, recipe_id),   -- receptenként egy vélemény
  CONSTRAINT fk_reviews_user   FOREIGN KEY (user_id)   REFERENCES users (id)   ON DELETE CASCADE,
  CONSTRAINT fk_reviews_recipe FOREIGN KEY (recipe_id) REFERENCES recipes (id) ON DELETE CASCADE,
  CONSTRAINT chk_reviews_score CHECK (score IS NULL OR score BETWEEN 1 AND 5)
);
```
- **PRIMARY KEY:** egyedileg azonosít egy sort (az `id`; a hozzászólás törlése ezzel hivatkozik rá).
- **UNIQUE:** a (`user_id`, `recipe_id`) pár egyedi → ugyanaz a felhasználó ugyanarról a receptről csak egy véleményt írhat, tehát kétszer nem értékelhet.
- **FOREIGN KEY:** csak létező felhasználóra / receptre hivatkozhat.
- **ON DELETE CASCADE:** ha a receptet törlik, az értékelései is törlődnek (nem maradnak „árva” sorok).
- **ON DELETE RESTRICT** (a `recipes.category_id`-n): amíg van recept egy kategóriában, a kategória nem törölhető.
- **ON DELETE RESTRICT** (a `recipe_ingredients.ingredient_id`-n): receptben használt alapanyag nem törölhető.
- **CHECK:** érték-szabály az adatbázis szintjén (a validátor mellett második védelmi vonal).
- **UNIQUE:** pl. `users.email` – nem lehet két fiók ugyanazzal az e-maillel.

### 2.3 Normalizálás (3NF) röviden
- **1NF:** minden mezőben egy érték. A hozzávalók ezért nem egy szövegmezőben vannak vesszővel, hanem külön sorokban.
- **2NF:** az összetett kulcsú táblákban minden adat az egész kulcstól függ (a `quantity` a recept *és* az alapanyag párosától).
- **3NF:** nincs tranzitív függés: a recept nem tárolja a kategória nevét, csak az azonosítóját.
- **Tudatos kivétel:** a bevásárlólista tétele szövegként tárolja a nevet, mert saját tétel is felvehető, és a lista nem függhet a receptek változásától.
- Az átlagos értékelést **nem tároljuk**, hanem `AVG(score)`-ral számoljuk, így nem lehet elavult. Az `AVG` a NULL-t kihagyja, így a csak hozzászólások nem számítanak bele.

### 2.4 Indexek
Az index olyan, mint egy könyv tárgymutatója: gyorsítja a keresést, de lassítja a beszúrást. Az elsődleges
és egyedi kulcsok indexek, az idegen kulcsokhoz pedig az InnoDB magától készít indexet (JOIN-okhoz). Ennél
többet nem tettünk be, mert ennyi adatnál nem gyorsítana érezhetően.

### 2.5 Gyakorló SQL (hasonló a `queries.sql` 1. és 2. lekérdezéséhez)
```sql
-- Receptek átlagos értékeléssel, a legjobb elöl (LEFT JOIN: az értékelés nélküli is benne van)
SELECT r.title, ROUND(AVG(rv.score), 1) AS atlag, COUNT(rv.score) AS ertekelesek
FROM recipes r
LEFT JOIN reviews rv ON rv.recipe_id = r.id
GROUP BY r.id, r.title
ORDER BY atlag DESC;
```
- `INNER JOIN` csak az egyező sorokat adja, a `LEFT JOIN` a bal tábla minden sorát.
- `GROUP BY` csoportosít, az `AVG`, `COUNT`, `SUM` csoportonként számol.
- `WHERE` a csoportosítás előtt szűr, `HAVING` utána (lásd az alapanyagkeresőt a [07-extra-funkciok.md](07-extra-funkciok.md)-ben).

## 3. Tesztelés – a legfontosabb fogalmak

### 3.1 Tesztszintek a projektben
| Szint | Példa | Fájl |
|---|---|---|
| Egységteszt | `scaleQuantity(600, 6, 3)` → `300` | `tests/portion.test.js` |
| Integrációs (API) teszt | `PUT /api/recipes/7/rating` saját receptre → 403 | `tests/integration/social.api.test.js` |
| Adatbázis-teszt | dupla értékelés → `ER_DUP_ENTRY` hiba | `tests/integration/database.test.js` |
| Biztonsági teszt | `' OR 1=1 --` a keresőben → 0 találat | `tests/integration/security.api.test.js` |
| Rendszerteszt (felület) | regisztráció → kedvenc → … → kijelentkezés böngészőben | `docs/08-teszteles.md` 5. fejezet |

### 3.2 Egy teszt felépítése (AAA: Arrange – Act – Assert)
```js
test('egy felhasználónak egy receptről egy véleménye lehet', async () => {
  // Arrange: a seed szerint Szabó Péter (3) már értékelte a Gulyáslevest (1)
  // Act + Assert: a második értékelést az adatbázis elutasítja
  await expect(
    conn.query('INSERT INTO reviews (user_id, recipe_id, score) VALUES (3, 1, 2)')
  ).rejects.toMatchObject({ code: 'ER_DUP_ENTRY' });
});
```

### 3.3 Supertest – HTTP kérés szerver indítása nélkül
```js
const res = await request(app).get('/api/recipes').query({ q: 'leves' });
expect(res.status).toBe(200);
expect(res.body.data.items.length).toBeGreaterThan(0);
```
A `request(app)` a memóriában küldi a kérést az Express alkalmazásnak; nem kell portot nyitni.

### 3.4 Miért külön tesztadatbázis?
A `npm run test:db` a `recipehub_test` adatbázist használja (`tests/integration/setup-env.js`).
Minden tesztfájl elején a `resetDatabase()` újratölti a sémát és a tesztadatokat, így:
- a tesztek **ismert kiinduló állapotból** indulnak (pl. tudjuk, hogy 8 recept van);
- egymást nem zavarják, bármilyen sorrendben futtathatók;
- a fejlesztés közben bevitt adatok a `recipehub` adatbázisban érintetlenek maradnak.

### 3.5 Tesztelési technikák, amiket használtunk
- **Ekvivalencia-osztályok:** vendég / felhasználó / szerző / admin – mindegyikre egy-egy teszt.
- **Határérték-elemzés:** értékelés 0 ❌, 1 ✓, 5 ✓, 6 ❌; adagszám 0 ❌, 1 ✓, 50 ✓, 51 ❌.
- **Negatív tesztek:** hibás JSON, hiányzó mezők, nem létező azonosító, más felhasználó adata.
- **Regressziós tesztek:** a hibajegyzék minden javított hibájához van teszt vagy ellenőrzés, ami a hiba visszatérését jelezné.

### 3.6 Kódlefedettség
`npm run test:coverage` megmutatja, a kód hány százaléka futott le tesztelés közben (nálunk kb. 98% sor).
A HTML jelentés: `backend/coverage/index.html`. Fontos: a 100% sem jelenti, hogy nincs hiba – csak azt,
hogy minden sor lefutott legalább egyszer; az ellenőrzések minősége számít.

### 3.7 Hibajegyzék
Minden hibánál rögzítjük: mi a jelenség, hogyan derült ki, mi volt az oka, mi a javítás, és az állapotát.
A ReceptTár hibajegyzéke: [08-teszteles.md](08-teszteles.md#6-hibajegyzék).

## 4. Gyakorló feladatok

1. phpMyAdminban nyisd meg a `recipehub` adatbázist, és futtasd le a `queries.sql` lekérdezéseit egyenként. Magyarázd el mindegyik eredményét.
2. Próbáld meg törölni a „Leves” kategóriát phpMyAdminból. Milyen hibát kapsz, és miért?
3. Írj lekérdezést: melyik felhasználónak van a legtöbb receptje? (`JOIN` + `GROUP BY` + `ORDER BY` + `LIMIT 1`)
4. Futtasd a teszteket (`npm test`, majd `npm run test:db`). Ronts el szándékosan egy validátort (pl. engedd a 6-os értékelést), és nézd meg, melyik teszt bukik el.
5. Írj új tesztet: egy hozzászólás 1000 karakterrel még elfogadható, 1001-gyel már nem (határérték).
6. Rajzold fel papíron az ER-diagramot emlékezetből, majd hasonlítsd össze az eredetivel.

## 5. Ellenőrző kérdések (vizsgára)

1. Mi a különbség az elsődleges és az idegen kulcs között? Mondj példát a projektből!
2. Hogyan valósítottátok meg a több-a-többhöz kapcsolatot a receptek és az alapanyagok között?
3. Mit jelent az `ON DELETE CASCADE` és a `RESTRICT`? Hol használjátok őket és miért?
4. Mi a normalizálás? Miért nem egy szövegmezőben tároljátok a hozzávalókat?
5. Mi a különbség a `WHERE` és a `HAVING`, illetve az `INNER JOIN` és a `LEFT JOIN` között?
6. Mi a különbség az egységteszt és az integrációs teszt között?
7. Miért külön adatbázison futnak a tesztek?
8. Mi a határérték-elemzés? Mondj példát!
9. Mutass egy hibát a hibajegyzékből, és meséld el, hogyan találtátok meg!
10. *(angolul)* How did you test your application?
11. *(angolul)* What tables does your database have, and how are they connected?
