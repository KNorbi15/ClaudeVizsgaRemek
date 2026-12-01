# 2. szakasz – MySQL adatbázis (magyarázat a csapatnak)

Ebben a szakaszban elkészült a ReceptTár teljes adatbázisa: 10 tábla (a 4. szakaszban a `sessions` lett a 11.), tesztadatok,
diagram, példalekérdezések, és a backend már csatlakozik az adatbázishoz.

## Mi készült el?

- `database/schema.sql` – a táblák létrehozása
- `database/seed.sql` – tesztadatok (kitalált személyek, `example.com` e-mail címek)
- `database/seed-receptek.sql` – további 45 bemutató recept képekkel (a `seed.sql` után fut; a tesztek nem használják)
- `database/queries.sql` – 8 összetettebb lekérdezés
- `database/recipehub_dump.sql` – teljes export (a vizsgán beadandó „dump”)
- `database/er-diagram.png` – adatbázismodell-diagram
- `backend/src/config/db.js` – kapcsolatkészlet (pool) a `mysql2/promise` csomaggal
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
| `users` | felhasználók | `username` és `email` egyedi; `password_hash` csak bcrypt hash; `role`: `user` vagy `admin` |
| `sessions` | bejelentkezési munkamenetek (4. szakasz) | csak a token SHA-256 hash-e; lejárati idő; felhasználó törlésekor törlődik |
| `categories` | receptkategóriák | `name` és `slug` egyedi |
| `recipes` | receptek | szerzője (`user_id`) és kategóriája (`category_id`) kötelező; `servings` 1–50 között |
| `ingredients` | alapanyagok törzslistája | `name` egyedi, így a „vöröshagyma” csak egyszer szerepel |
| `recipe_ingredients` | melyik receptben mennyi van miből | összetett kulcs: (`recipe_id`, `ingredient_id`); `quantity` NULL = „ízlés szerint” |
| `favorites` | kedvencek | összetett kulcs: (`user_id`, `recipe_id`) → egy receptet csak egyszer lehet menteni |
| `ratings` | 1–5 csillagos értékelések | összetett kulcs → egy felhasználó egy receptet csak egyszer értékel; CHECK: `score` 1–5 |
| `comments` | hozzászólások | saját `id`, mert egy felhasználó többször is hozzászólhat ugyanahhoz a recepthez |
| `shopping_lists` | bevásárlólisták | egy felhasználónak több listája lehet |
| `shopping_list_items` | lista tételei | a név és mennyiség le van másolva, így a lista nem változik, ha a recept módosul |

## Kapcsolatok

- **1:N (egy a többhöz):** egy felhasználónak sok receptje lehet, de minden receptnek egy szerzője van.
  Ugyanígy: kategória → receptek, recept → kommentek, lista → tételek.
- **N:M (több a többhöz):** egy receptben sok alapanyag van, és egy alapanyag sok receptben szerepel.
  Ezt relációs adatbázisban **kapcsolótáblával** oldjuk meg: ez a `recipe_ingredients`.
  A `favorites` és a `ratings` is kapcsolótábla a `users` és a `recipes` között, saját adattal
  (mentés ideje, pontszám).

## Mi történik törléskor? (ON DELETE)

| Kapcsolat | Szabály | Miért? |
|---|---|---|
| recept → hozzávalók, kommentek, értékelések, kedvencek | `CASCADE` | törölt recept adatai feleslegesek |
| felhasználó → receptjei, kommentjei, listái | `CASCADE` | fiók törlésekor minden adata törlődik |
| kategória → receptek | `RESTRICT` | használatban lévő kategóriát nem lehet véletlenül törölni |
| alapanyag → recept hozzávalói | `RESTRICT` | ne tűnjön el egy hozzávaló a receptekből |
| alapanyag → bevásárlólista tétele | `SET NULL` | a tétel a nevével együtt megmarad, csak a hivatkozás szűnik meg |

## Normalizálás röviden

- **1NF:** minden mező egyetlen értéket tárol (a hozzávalók nem vesszővel felsorolva vannak egy mezőben, hanem külön sorokban).
- **2NF:** a kapcsolótáblákban minden mező a teljes összetett kulcstól függ (a mennyiség a recept *és* az alapanyag párosától).
- **3NF:** nincs ismétlődő adat: a kategória nevét nem írjuk be minden receptbe, csak a `category_id`-t.
- **Tudatos kivétel:** a bevásárlólista tétele lemásolja az alapanyag nevét (*denormalizálás*), mert a listának
  akkor is meg kell maradnia, ha a recept vagy az alapanyag változik.
- Az **átlagos értékelést nem tároljuk**, hanem lekérdezéskor számoljuk (`AVG`), így sosem lehet elavult.

## Indexek

- Minden elsődleges és egyedi kulcs automatikusan index.
- Minden idegen kulcsra van index (gyors JOIN).
- `recipes.created_at`: a „legújabb receptek” rendezéshez.
- `comments (recipe_id, created_at)`: egy recept kommentjei időrendben.
- `FULLTEXT (title, description)`: szöveges keresés a receptekben.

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
| 7 | szöveges keresés | `MATCH ... AGAINST` (FULLTEXT) |
| 8 | egy felhasználó kedvencei | `JOIN`, rendezés |

## A backend és az adatbázis kapcsolata

`backend/src/config/db.js` egy **pool**-t (kapcsolatkészletet) hoz létre. A pool előre megnyit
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
Ellenőrzik: a táblák létezését, a tesztadatokat, a dupla értékelés és dupla kedvenc tiltását,
az egyedi e-mailt, a CHECK szabályokat, az idegen kulcsokat, a CASCADE / RESTRICT / SET NULL viselkedést
és azt, hogy a jelszavak bcrypt hash-ként vannak tárolva.

**Futtatási eredmény (2026.11.30., MariaDB 11.4):** 12/12 adatbázis-teszt és 8/8 API-teszt sikeres.

## Lehetséges vizsgakérdések

1. Mi a különbség az elsődleges kulcs és az idegen kulcs között?
2. Hogyan valósítottátok meg a több-a-többhöz kapcsolatot a receptek és az alapanyagok között?
3. Hogyan akadályozza meg az adatbázis, hogy valaki kétszer értékelje ugyanazt a receptet?
4. Mi történik a kommentekkel, ha törlünk egy receptet? És ha egy kategóriát?
5. Miért nem tároljátok az átlagos értékelést külön mezőben?
6. Mi az a paraméterezett lekérdezés, és mi ellen véd?
7. Mire jó az index, és miért nem teszünk minden oszlopra indexet?
8. *(angolul)* Explain the relationship between users, recipes and ratings.
