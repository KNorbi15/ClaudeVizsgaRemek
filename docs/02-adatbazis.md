# 2. szakasz – MySQL adatbázis (magyarázat a csapatnak)

Ebben a szakaszban elkészült a ReceptTár teljes adatbázisa: **8 tábla, 9 idegen kulcs**, tesztadatok,
diagram, példalekérdezések, és a backend már csatlakozik az adatbázishoz.

> **2026. december – egyszerűsítés:** az első változat 11 táblás volt, 15 kapcsolattal. Ezt átláthatóbbra
> egyszerűsítettük, hogy minden táblát és kapcsolatot könnyen el lehessen magyarázni. Mi változott és miért:
> lásd lent az [Egyszerűsítés: 11 helyett 8 tábla](#egyszerűsítés-11-helyett-8-tábla) részt.

## Mi készült el?

- `database/schema.sql` – a táblák létrehozása
- `database/seed.sql` – tesztadatok (kitalált személyek, `example.com` e-mail címek)
- `database/seed-receptek.sql` – további 45 bemutató recept képekkel (a `seed.sql` után fut; a tesztek nem használják)
- `database/queries.sql` – 9 összetettebb lekérdezés
- `database/recipehub_dump.sql` – teljes export (a vizsgán beadandó „dump”)
- `database/er-diagram.png` – adatbázismodell-diagram
- `backend/src/db.js` – kapcsolatkészlet (pool) a `mysql2/promise` csomaggal
- `backend/scripts/db-setup.js` – `npm run db:reset`: séma és tesztadatok betöltése
- `GET /api/health` most már az adatbázist is ellenőrzi (elérhetetlen DB esetén 503)
- 12 adatbázis-integrációs teszt (`npm run test:db`)

## Telepítés XAMPP-pal

1. Indítsd el a XAMPP Control Panelben a **MySQL** modult (az Apache nem kell).
2. Két lehetőség az adatbázis betöltésére:
   - **phpMyAdmin:** <http://localhost/phpmyadmin> → *Importálás* → `database/schema.sql`, majd ugyanígy `database/seed.sql` és `database/seed-receptek.sql`.
     (Egyszerűbb: a `database/recipehub_dump.sql` egyben tartalmaz mindent.)
     (Az Apache is kell a phpMyAdminhoz.)
   - **Parancssor:** `cd backend` → `npm run db:reset`
3. A `backend/.env` fájlban a XAMPP alapbeállítása: `DB_USER=root`, `DB_PASSWORD=` (üres).
4. `npm run dev`, majd <http://localhost:3000/api/health> → `"database": "connected"`.

> A XAMPP valójában **MariaDB**-t tartalmaz, ami a MySQL-lel kompatibilis „testvér”.
> Az SQL fájlokat úgy írtuk, hogy MySQL 8 és MariaDB 10.4+ alatt is működjenek.

## Az adatbázismodell

![Adatbázismodell-diagram](../database/er-diagram.png)

A diagram jelölései: `||` = pontosan egy, `o{` = nulla vagy több, `o|` = nulla vagy egy.
PK = elsődleges kulcs, FK = idegen kulcs, UK = egyedi mező.

## A táblák

| Tábla | Mit tárol? | Fontos szabályok |
|---|---|---|
| `users` | felhasználók és a bejelentkezésük | `username` és `email` egyedi; `password_hash` csak bcrypt hash; `role`: `user` vagy `admin`; `session_token` a bejelentkezési token SHA-256 hash-e (NULL = nincs bejelentkezve), `session_expires` a lejárata |
| `categories` | receptkategóriák | `name` egyedi |
| `recipes` | receptek | szerzője (`user_id`) és kategóriája (`category_id`) kötelező; `servings` 1–50 között |
| `ingredients` | alapanyagok törzslistája | `name` egyedi, így a „vöröshagyma” csak egyszer szerepel |
| `recipe_ingredients` | melyik receptben mennyi van miből | összetett kulcs: (`recipe_id`, `ingredient_id`); `quantity` NULL = „ízlés szerint” |
| `favorites` | kedvencek | összetett kulcs: (`user_id`, `recipe_id`) → egy receptet csak egyszer lehet menteni |
| `reviews` | vélemények: értékelés (1–5 csillag) **és/vagy** hozzászólás | egyedi (`user_id`, `recipe_id`) → egy felhasználónak egy receptről egy véleménye van; `score` NULL = csak hozzászólt, `body` NULL = csak értékelt; CHECK: `score` 1–5 |
| `shopping_items` | a bevásárlólista tételei | minden felhasználónak egy listája van: a saját `user_id`-jú sorok; a név szövegként van tárolva |

## Kapcsolatok (9 idegen kulcs)

| # | Kapcsolat | Típus | Idegen kulcs |
|---|---|---|---|
| 1 | felhasználó → receptjei | 1:N | `recipes.user_id` |
| 2 | kategória → receptek | 1:N | `recipes.category_id` |
| 3–4 | recept ↔ alapanyag | N:M | `recipe_ingredients.recipe_id`, `.ingredient_id` |
| 5–6 | felhasználó ↔ kedvenc recept | N:M | `favorites.user_id`, `.recipe_id` |
| 7–8 | felhasználó ↔ véleményezett recept | N:M | `reviews.user_id`, `.recipe_id` |
| 9 | felhasználó → bevásárlólista tételei | 1:N | `shopping_items.user_id` |

- **1:N (egy a többhöz):** egy felhasználónak sok receptje lehet, de minden receptnek egy szerzője van.
- **N:M (több a többhöz):** egy receptben sok alapanyag van, és egy alapanyag sok receptben szerepel.
  Ezt relációs adatbázisban **kapcsolótáblával** oldjuk meg: ez a `recipe_ingredients`.
  A `favorites` és a `reviews` is kapcsolótábla a `users` és a `recipes` között, saját adattal
  (mentés ideje, illetve csillag és szöveg).

## Mi történik törléskor? (ON DELETE)

| Kapcsolat | Szabály | Miért? |
|---|---|---|
| recept → hozzávalók, vélemények, kedvencek | `CASCADE` | törölt recept adatai feleslegesek |
| felhasználó → receptjei, véleményei, kedvencei, bevásárlólistája | `CASCADE` | fiók törlésekor minden adata törlődik |
| kategória → receptek | `RESTRICT` | használatban lévő kategóriát nem lehet véletlenül törölni |
| alapanyag → recept hozzávalói | `RESTRICT` | ne tűnjön el egy hozzávaló a receptekből |

## Normalizálás röviden

- **1NF:** minden mező egyetlen értéket tárol (a hozzávalók nem vesszővel felsorolva vannak egy mezőben, hanem külön sorokban).
- **2NF:** a kapcsolótáblákban minden mező a teljes összetett kulcstól függ (a mennyiség a recept *és* az alapanyag párosától).
- **3NF:** nincs ismétlődő adat: a kategória nevét nem írjuk be minden receptbe, csak a `category_id`-t.
- **Tudatos kivétel:** a bevásárlólista tétele szövegként tárolja a nevet (nem alapanyag-azonosítóként), mert saját
  tétel is felvehető („kenyér a leveshez”), és a listának akkor is meg kell maradnia, ha a recept változik.
- Az **átlagos értékelést nem tároljuk**, hanem lekérdezéskor számoljuk (`AVG(score)`), így sosem lehet elavult.
  Az `AVG` és a `COUNT(score)` a NULL-t kihagyja, ezért a csak hozzászólást tartalmazó vélemények nem rontják az átlagot.

## Indexek

- Minden elsődleges és egyedi kulcs automatikusan index (pl. `uq_reviews_user_recipe`).
- Az idegen kulcsokhoz az InnoDB magától készít indexet (gyors JOIN), ezért ezeket nem írjuk ki külön.
- Több indexet nem tettünk be: ennyi adatnál nem gyorsítana érezhetően, csak bonyolítaná a sémát.

## Egyszerűsítés: 11 helyett 8 tábla

A csapat visszajelzése alapján („túl sok a kapcsolat, túl sok benne a redundáns”) a sémát egyszerűsítettük.

| Régi | Új | Miért jobb? |
|---|---|---|
| `ratings` + `comments` (2 tábla, 4 kapcsolat) | `reviews` (1 tábla, 2 kapcsolat) | mindkettő „egy felhasználó véleménye egy receptről”; egy sorban a csillag és a szöveg |
| `shopping_lists` + `shopping_list_items` (2 tábla, 3 kapcsolat) | `shopping_items` (1 tábla, 1 kapcsolat) | egy felhasználónak egy bevásárlólista elég; nincs listanév, nincs külön lista-azonosító |
| `sessions` tábla | `users.session_token`, `users.session_expires` | egy felhasználónak egyszerre egy munkamenete van; a jelszócsere és a letiltás is egyszerűbb |
| `categories.slug`, `categories.description` | csak `name` | a slug a névből levezethető adat volt (redundáns), a leírást sehol nem használtuk |
| `users.avatar_url`, `updated_at` oszlopok | törölve | a felületen nem jelentek meg |
| `shopping_list_items.ingredient_id`, `sort_order` | törölve | a nevet úgyis tároltuk; a sorrend az `id` |
| `FULLTEXT` és kézi indexek, `ON UPDATE CASCADE` | törölve | az API `LIKE`-kal keres, az azonosítók nem változnak |

Eredmény: **11 → 8 tábla, 15 → 9 idegen kulcs.** A követelmények (CRUD, kategóriák, alapanyagok, keresés,
kedvencek, értékelés, hozzászólás, bevásárlólista, admin) mind megmaradtak.

## Karakterkódolás

`utf8mb4` + `utf8mb4_hungarian_ci`: minden ékezetes betű és emoji tárolható, és a rendezés
a magyar ábécé szerint történik (pl. az „ö” az „o” után jön). A `_ci` jelentése: nem
különbözteti meg a kis- és nagybetűt (case insensitive).

## Példalekérdezések (`database/queries.sql`)

| # | Mit mutat? | SQL elemek |
|---|---|---|
| 1 | receptlista szerzővel, kategóriával, átlagos értékeléssel, kedvencszámmal | több `JOIN`, `LEFT JOIN`, `AVG`, `COUNT(DISTINCT)`, `LIMIT/OFFSET` (lapozás) |
| 2 | legjobbra értékelt receptek | `GROUP BY`, `HAVING` |
| 3 | alapanyagkereső | `IN`, csoportosítás, alkérdés |
| 4 | adagkalkulátor | számított oszlop |
| 5 | kategóriák receptszámmal | `LEFT JOIN` (üres kategória is látszik) |
| 6 | felhasználói statisztika | `LEFT JOIN` több szinten |
| 7 | szöveges keresés | `LIKE '%...%'` |
| 8 | egy felhasználó kedvencei | `JOIN`, rendezés |
| 9 | egy recept hozzászólásai | `JOIN`, `IS NOT NULL` |

## A backend és az adatbázis kapcsolata

`backend/src/db.js` egy **pool**-t (kapcsolatkészletet) hoz létre. A pool előre megnyit
néhány kapcsolatot, és a kérések ezeket kölcsönzik, így nem kell minden kérésnél újra csatlakozni.

A 3. szakasztól minden lekérdezés így néz ki (paraméterezett lekérdezés):

```js
const [rows] = await pool.query('SELECT * FROM recipes WHERE id = ?', [recipeId]);
```

A `?` helyére a `mysql2` biztonságosan illeszti be az értéket, így az SQL injection nem lehetséges.
**Soha** nem rakunk össze SQL-t szövegösszefűzéssel a felhasználó adataiból.

## Tesztelés

| Parancs | Mit futtat? | Kell hozzá adatbázis? |
|---|---|---|
| `npm test` | API-tesztek (az adatbázist ál-modullal helyettesítik) | nem |
| `npm run test:db` | adatbázis-integrációs tesztek | igen (`npm run db:reset` után) |

Az adatbázis-tesztek tranzakcióban futnak, és a végén visszagörgetik a változásokat, így az adatok nem változnak.
Ellenőrzik: a 8 tábla létezését, a tesztadatokat, a dupla vélemény és dupla kedvenc tiltását,
az egyedi e-mailt, a CHECK szabályokat, a csak hozzászólást (score = NULL), az idegen kulcsokat, a CASCADE / RESTRICT
viselkedést és azt, hogy a jelszavak bcrypt hash-ként vannak tárolva.

**Futtatási eredmény (2026.12.02., MariaDB 10.4 és 11.4):** a teljes `npm run test:db` 148/148 sikeres
(részletek: `docs/08-teszteles.md`, `docs/teszteredmenyek/`).

## Lehetséges vizsgakérdések

1. Mi a különbség az elsődleges kulcs és az idegen kulcs között?
2. Hogyan valósítottátok meg a több-a-többhöz kapcsolatot a receptek és az alapanyagok között?
3. Hogyan akadályozza meg az adatbázis, hogy valaki kétszer értékelje ugyanazt a receptet? (`uq_reviews_user_recipe`)
4. Mi történik a véleményekkel, ha törlünk egy receptet? És ha egy kategóriát?
5. Miért vontátok össze az értékelést és a hozzászólást egy táblába? Mit jelent, ha a `score` NULL?
6. Miért nem tároljátok az átlagos értékelést külön mezőben?
7. Mi az a paraméterezett lekérdezés, és mi ellen véd?
8. Mire jó az index, és miért nem teszünk minden oszlopra indexet?
9. *(angolul)* Explain the relationship between users, recipes and reviews.
