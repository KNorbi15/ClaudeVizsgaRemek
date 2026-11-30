# Adatbázis

| Fájl | Tartalom |
|---|---|
| `schema.sql` | A 11 tábla létrehozása (kulcsok, indexek, CHECK és ON DELETE szabályok) |
| `seed.sql` | Tesztadatok: 4 felhasználó, 6 kategória, 34 alapanyag, 8 recept, értékelések, kommentek, bevásárlólista |
| `seed-receptek.sql` | 45 bemutató recept (összesen 53) képekkel, 75 további alapanyag, értékelések, kommentek. A `seed.sql` után fut; az automatikus tesztek nem töltik be |
| `queries.sql` | Összetettebb példalekérdezések (JOIN, GROUP BY, HAVING, alkérdés, FULLTEXT) |
| `recipehub_dump.sql` | Teljes adatbázis-export (séma + adatok) a vizsgabeadáshoz |
| `er-diagram.mmd` / `.png` | Adatbázismodell-diagram (Mermaid forrás és kép) |

Részletes magyarázat: [docs/02-adatbazis.md](../docs/02-adatbazis.md).
Minden tesztfelhasználó jelszava: `Jelszo123!`

A receptképek a `frontend/assets/recipes/` mappában vannak, a forrásuk és licencük: [docs/kepforrasok.md](../docs/kepforrasok.md).
