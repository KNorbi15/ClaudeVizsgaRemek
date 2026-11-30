# 7. szakasz – Extra funkciók: alapanyagkereső, adagkalkulátor, bevásárlólista

Ez a három funkció teszi a RecipeHubot igazán hasznossá a konyhában. Mindhárom működik
asztali gépen és telefonon is.

## 1. „Mi van itthon?” – alapanyag alapú keresés

**Mit csinál?** A felhasználó kiválasztja, milyen alapanyagai vannak (pl. tojás, liszt, tej),
és a rendszer megmutatja, mit főzhet belőlük. Minden találatnál látszik, hány hozzávaló van meg,
és mi hiányzik még („3 / 5 megvan – hiányzik: vaj, cukor”).

**Végpont:** `GET /api/recipes/by-ingredients?ids=12,9,8` (1–20 alapanyag-azonosító, vesszővel).

**Hogyan működik az SQL?** (`models/recipe.model.js` → `findByIngredients`)

```sql
SELECT ri.recipe_id,
       SUM(ri.ingredient_id IN (12, 9, 8)) AS matched_count,  -- hány van meg
       COUNT(*)                            AS ingredient_count -- hány kell összesen
FROM recipe_ingredients ri
GROUP BY ri.recipe_id
HAVING matched_count > 0
```

- Az `ingredient_id IN (…)` minden sorra 1-et (igaz) vagy 0-t (hamis) ad, ezek összege a meglévők száma.
- `HAVING` szűr a csoportosítás *után* (a `WHERE` csak előtte tudna).
- Sorrend: elöl a legtöbb egyezés, azon belül a legkevesebb hiányzó.
- A hiányzó hozzávalók nevét **egyetlen** második lekérdezés hozza le az összes találathoz
  (nem receptenként egy – ez az „N+1 lekérdezés” hiba elkerülése).
- Az azonosítók listája is paraméterként megy át (`IN (?)`), a mysql2 biztonságosan kifejti.

**Frontend:** `ingredient-search.html` – keresőmező javaslatokkal (`GET /api/ingredients?q=`),
a kiválasztott alapanyagok „chip”-ként jelennek meg, és minden változtatás után frissül a találati lista.

## 2. Adagkalkulátor

**Mit csinál?** A recept oldalon a `−` / `+` gombokkal másik adagszámot választva
minden mennyiség arányosan átszámolódik (pl. 6 adagos gulyásleves 3 adagra: 600 g hús → 300 g).

**Képlet** (`utils/portion.js`):

```
új mennyiség = eredeti mennyiség × új adagszám / eredeti adagszám
```

Kerekítés, hogy olvasható maradjon: 10 alatt 2 tizedes, 100 alatt 1 tizedes, felette egész szám.
Az „ízlés szerint” hozzávaló (mennyiség nélküli, `NULL`) az is marad.

**Végpont:** `GET /api/recipes/:id?servings=3` – a válaszban a `scaledServings` és az átszámolt
hozzávalók. Az adagszám 1–50 lehet, különben `400`. A frontend gépelés nélkül, gombnyomásra kéri le.

Miért a szerveren számolunk? Így a bevásárlólista (lásd lent) **ugyanazzal a függvénnyel**
számol, tehát a recept oldalon látott és a listára kerülő mennyiség biztosan egyezik.
A függvényt 5 unit teszt ellenőrzi (`tests/portion.test.js`).

## 3. Bevásárlólisták

**Mit csinál?** A recept oldalon a „Bevásárlólistára” gombbal a hozzávalók (a kiválasztott adagszámra
átszámolva) egy új listára vagy egy meglévőhöz kerülnek. A listán a tételek kipipálhatók (a boltban,
egy kézzel), saját tétel is felvehető (pl. „szalvéta”), és a kipipáltak egy gombbal törölhetők.

| Metódus | Útvonal | Leírás |
|---|---|---|
| GET | `/api/shopping-lists` | saját listák, tételszámmal |
| POST | `/api/shopping-lists` | üres lista `{ "name": "…" }` |
| POST | `/api/shopping-lists/from-recipe` | `{ recipeId, servings?, listId? }` – receptből új (201) vagy meglévő listába (200) |
| GET | `/api/shopping-lists/:id` | egy lista tételekkel (a kipipáltak a végén) |
| PATCH | `/api/shopping-lists/:id` | átnevezés |
| DELETE | `/api/shopping-lists/:id` | lista törlése (a tételei is törlődnek – `ON DELETE CASCADE`) |
| POST | `/api/shopping-lists/:id/items` | saját tétel |
| PATCH | `/api/shopping-lists/:id/items/:itemId` | kipipálás / módosítás |
| DELETE | `/api/shopping-lists/:id/items/:itemId` | tétel törlése |
| DELETE | `/api/shopping-lists/:id/items/checked` | kipipált tételek törlése |

Minden végpont bejelentkezést igényel.

**Érdekes megoldások** (`services/shoppingList.service.js`):
- **Összevonás:** ha egy meglévő listán már van „liszt (g)”, és egy másik recept is lisztet kér grammban,
  nem lesz két sor, hanem a mennyiségek összeadódnak.
- **Tranzakció:** a lista és az összes tétel létrehozása egy `withTransaction` blokkban történik.
  Ha közben hiba van, semmi nem marad félkészen az adatbázisban.
- **Mások listája:** más felhasználó listájára `404`-et adunk (nem `403`-at), így azt sem árulja el
  a szerver, hogy az a lista létezik.
- A tétel az alapanyag **nevét is** eltárolja, így ha az alapanyagot később törlik
  (`ON DELETE SET NULL`), a listán a tétel akkor is olvasható marad.

## Tesztek

`tests/integration/extras.api.test.js` – **16** teszt, például:
- a legtöbb egyező hozzávalójú recept van elöl, a hiányzók listájával; nincs találat → üres lista;
- a Gulyásleves 6 helyett 3 adagra: minden mennyiség pontosan a fele;
- receptből új lista átszámolt mennyiségekkel; második recept meglévő listához: az azonos tételek összeadódnak;
- más felhasználó listája nem látható és nem bővíthető (404);
- kipipálás, kipipáltak törlése, hibás adatok → 400, vendég → 401.

## Lehetséges vizsgakérdések

1. Mi a különbség a `WHERE` és a `HAVING` között? Hol használjátok a `HAVING`-et?
2. Hogyan számolja át az adagkalkulátor a mennyiségeket? Mi történik az „ízlés szerint” tétellel?
3. Mi az adatbázis-tranzakció, és miért kell a bevásárlólista létrehozásához?
4. Miért 404-et kap, aki más listáját kéri, és nem 403-at?
5. *(angolul)* How does the ingredient-based search find recipes?
