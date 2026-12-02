# 10. Egyszerűsítés a csapat tudásszintjéhez és teljesen magyar felület

**Dátum:** 2026.12.01.

## Miért?

A korábbi backend „vállalati” felépítésű volt: minden kérés öt rétegen ment át
(route → validator → controller → service → model), saját hibaosztállyal (`AppError`) és CSRF tokennel.
Ez működött, de a csapat az iskolában ennél egyszerűbb Express felépítést tanult, és a vizsgán
minden sort el kell tudnunk magyarázni. Ezért átírtuk az iskolai minta
(`suli/backend/penz`: `server.js` + `kozep.js` + `validation.js`) szerint.

## Mi változott?

| Előtte | Most |
|---|---|
| 60 fájl a `backend/src`-ben, kb. 2400 sor | 28 fájl, kb. 1700 sor |
| `routes/` + `controllers/` + `services/` + `models/` | `routes/*.js`: témánként egy router, a végpontokban az SQL is |
| `validators/` + `req.validated` (`matchedData`) | `validation/*.js`: szabálylista + `validate` a végén, mint a suliban |
| `throw new AppError(404, …)` | `return hiba(res, 404, 'RECIPE_NOT_FOUND', 'A recept nem található.')` |
| `requireAuth`, `requireRole('admin')` | `csakBejelentkezve`, `csakAdmin` |
| service-ben ellenőrzött létezés | `keresRecept`, `keresTetel` middleware (mint a suli `findItem`) |
| `withTransaction()` segédfüggvény | a tranzakció kiírva: `beginTransaction` → `commit` / `rollback` |
| CSRF token (`rh_csrf` cookie + `X-CSRF-Token` fejléc) | `SameSite=Strict` munkamenet-cookie |
| RecipeHub, néhány angol felirat | **ReceptTár**, minden felirat és hibaüzenet magyar, magyar 404-es oldal |

Ami **nem** változott: az adatbázis, az API címei és a válaszok formája (`{ success, data }`),
ezért a weboldal és az összes API-teszt ugyanúgy működik. Új adatbázis-betöltés nem kell.

## Mit tartottunk meg, ami a suli anyagán túlmegy, és miért?

| Megoldás | Miért kell? |
|---|---|
| MySQL kapcsolat (`mysql2`, `pool.query`, `?` paraméterek) | a vizsgaremekhez adatbázis kell; a `?` véd az SQL injection ellen |
| `bcrypt` | jelszót tilos sima szövegként tárolni |
| munkamenet-cookie (`cookie-parser`, `users.session_token`) | a bejelentkezéshez |
| tranzakció a recept és a bevásárlólista mentésénél | hogy ne maradjon félkész adat |
| `helmet`, próbálkozási korlát (`express-rate-limit`) | egy-egy sor, a biztonsági követelményekhez |

## Hol kezdjem a tanulást?

[backend-learning.md](backend-learning.md) – olvasási sorrend, egy kérés útja, gyakorló feladatok.
A legegyszerűbb teljes példa a `backend/src/routes/kategoriak.js` (GET, POST, PUT, DELETE).

## Tesztek

Az átírás után mind a 172 automata teszt sikeres (28 egységteszt + 144 adatbázis- és API-teszt),
MariaDB 10.4-en és 11.4-en is. Közben egy valódi hibát is találtak (H-09 a
[08-teszteles.md](08-teszteles.md) hibajegyzékében). A böngészős ellenőrzés mind a 14 oldalon
(asztali és mobil nézetben) 0 JavaScript-hibát és 0 vízszintes görgetést mutatott.
