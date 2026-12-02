# 7. szakasz – Extra funkciók: alapanyagkereső, adagkalkulátor, bevásárlólista

Ez a három funkció teszi a ReceptTárat igazán hasznossá a konyhában. Mindhárom működik
asztali gépen és telefonon is.

## 1. „Mi van itthon?” – alapanyag alapú keresés

**Mit csinál?** A felhasználó kiválasztja, milyen alapanyagai vannak (pl. tojás, liszt, tej),
és a rendszer megmutatja, mit főzhet belőlük. Minden találatnál látszik, hány hozzávaló van meg,
és mi hiányzik még („3 / 5 megvan – hiányzik: vaj, cukor”).

**Végpont:** `GET /api/recipes/by-ingredients?ids=12,9,8` (1–20 alapanyag-azonosító, vesszővel).

**Hogyan működik az SQL?** (`routes/receptek.js` → `/by-ingredients`)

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

**Képlet** (`adagSzamolas()` a `segedek.js`-ben):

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

## 3. Bevásárlólista

**Mit csinál?** A recept oldalon a „Bevásárlólistára” gombbal a hozzávalók (a kiválasztott adagszámra
átszámolva) a felhasználó bevásárlólistájára kerülnek. Mindenkinek **egy** listája van (`shopping_items` tábla,
a saját `user_id`-jú sorok). A tételek kipipálhatók (a boltban, egy kézzel), saját tétel is felvehető
(pl. „szalvéta”), és a kipipáltak egy gombbal törölhetők.

| Metódus | Útvonal | Leírás |
|---|---|---|
| GET | `/api/shopping-list` | a saját tételek (a kipipáltak a végén) |
| POST | `/api/shopping-list/items` | saját tétel `{ name, quantity?, unit? }` (201) |
| POST | `/api/shopping-list/from-recipe` | `{ recipeId, servings? }` – a recept hozzávalói a listára (200) |
| PATCH | `/api/shopping-list/items/:id` | kipipálás / módosítás |
| DELETE | `/api/shopping-list/items/:id` | tétel törlése (204) |
| DELETE | `/api/shopping-list/items/checked` | kipipált tételek törlése |

Minden végpont bejelentkezést igényel, és a módosító végpontok a frissített listát adják vissza.

**Érdekes megoldások** (`routes/bevasarlolista.js`):
- **Összevonás:** ha a listán már van „liszt (g)”, és egy másik recept is lisztet kér grammban,
  nem lesz két sor, hanem a mennyiségek összeadódnak (`name = ? AND unit <=> ?`; a `<=>` a NULL-ra is működik).
- **Mások tételei:** a `keresTetel` middleware (mint a suli `findItem`) csak a saját tételek között keres
  (`WHERE id = ? AND user_id = ?`), így más tételére `404`-et adunk, és azt sem árulja el, hogy létezik.
- A tétel neve szövegként van tárolva, így a lista akkor sem változik, ha a recept később módosul.

## 4. Alapanyag-választó a receptszerkesztőben (új alapanyag felvételével)

A recept feltöltésekor a hozzávaló nevét egy **saját kereső-legördülővel** adjuk meg
(`frontend/js/autocomplete.js`). Korábban a böngésző beépített `<datalist>` listáját használtuk,
de annak a kinézetét nem lehet CSS-sel formázni, és minden böngészőben máshogy néz ki.

Hogyan működik?
1. Gépelés közben (150 ms várakozás után, hogy ne minden billentyűnél menjen kérés) a
   `GET /api/ingredients?q=papr&limit=8` végpontot hívja. A válaszokat megjegyzi (gyorsítótár),
   és ha közben újabb gépelés indult, a régi választ eldobja.
2. A találatokban a beírt részt kiemeli (`<mark>`), szövegként beszúrva (XSS-biztosan).
3. Ha a beírt név pontosan még nincs a listában, a lista alján megjelenik a
   **„+ Új alapanyag: „kókusz reszelék””** sor. Erre kattintva a `POST /api/ingredients` elmenti.
4. Billentyűzettel is használható: ↑ ↓ mozgás, Enter választás (ilyenkor nem küldi be a receptet), Esc bezárás.
5. Akadálymentes: a WAI-ARIA *combobox* mintát követi (`role="combobox"`, `role="listbox"`,
   `aria-expanded`, `aria-activedescendant`), így a képernyőolvasó is felolvassa a kijelölt javaslatot.

A szerver oldalon (`POST /api/ingredients`, csak bejelentkezve):
- a validátor egységesíti a nevet: levágja a szóközöket, a belső szóközöket egyre cseréli és
  kisbetűsít („  Kókusz   Tej ” → „kókusz tej”), 2–100 karakter, csak betű, szám és néhány írásjel;
- ha ilyen nevű alapanyag már van, **nem jön létre duplikátum**: a meglévőt adja vissza 200-as kóddal,
  új alapanyagnál 201-et (az `ingredients.name` oszlop egyedi kulcsa is véd ez ellen);
- a recept mentése továbbra is felveszi az ismeretlen alapanyagot, ha valaki egyszerűen csak beírja
  a nevét és nem a „+ Új alapanyag” sort választja.

## Tesztek

`tests/integration/extras.api.test.js` – **16** teszt, például:
- a legtöbb egyező hozzávalójú recept van elöl, a hiányzók listájával; nincs találat → üres lista;
- a Gulyásleves 6 helyett 3 adagra: minden mennyiség pontosan a fele;
- receptből új lista átszámolt mennyiségekkel; második recept meglévő listához: az azonos tételek összeadódnak;
- más felhasználó listája nem látható és nem bővíthető (404);
- kipipálás, kipipáltak törlése, hibás adatok → 400, vendég → 401.

`tests/integration/categories.api.test.js` – az új alapanyag felvétele: vendég → 401, új név → 201
(egységesítve), létező név → 200 ugyanazzal az azonosítóval és duplikátum nélkül, hibás név (üres,
1 karakter, `<script>`, szám) → 400.

## Lehetséges vizsgakérdések

1. Mi a különbség a `WHERE` és a `HAVING` között? Hol használjátok a `HAVING`-et?
2. Hogyan számolja át az adagkalkulátor a mennyiségeket? Mi történik az „ízlés szerint” tétellel?
3. Mi az adatbázis-tranzakció, és miért kell a bevásárlólista létrehozásához?
4. Miért 404-et kap, aki más listáját kéri, és nem 403-at?
5. *(angolul)* How does the ingredient-based search find recipes?
6. Miért nem jön létre duplikált alapanyag, ha két felhasználó ugyanazt a nevet adja meg?
