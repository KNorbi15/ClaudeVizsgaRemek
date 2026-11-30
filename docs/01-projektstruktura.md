# 1. szakasz – Projektstruktúra (magyarázat a csapatnak)

Ebben a szakaszban egy elindítható, de még adatbázis nélküli Node.js projekt készült.
Ez a fájl elmagyarázza, mi miért van, hogy a vizsgán el tudjátok mondani.

## Mi készült el?

- Express szerver, ami a `3000`-es porton fut.
- Egy `GET /api/health` végpont, ami megmondja, hogy fut-e a szerver.
- Egységes JSON válaszformátum és központi hibakezelés.
- A frontend (statikus HTML/CSS/JS) kiszolgálása ugyanarról a szerverről.
- 7 automatizált teszt (Jest + Supertest), mind sikeres.

## Telepített csomagok

| Csomag | Mire kell? | Típus |
|---|---|---|
| `express` (5.x) | Webszerver keretrendszer: útvonalak, middleware-ek | futási |
| `dotenv` | A `.env` fájlból betölti a beállításokat a `process.env`-be | futási |
| `helmet` | Biztonsági HTTP fejléceket állít be (pl. tiltja az oldal más oldalba ágyazását) | futási |
| `jest` | Tesztkeretrendszer: `describe`, `test`, `expect` | fejlesztői |
| `supertest` | HTTP kéréseket küld az Express apphoz a tesztekben, port megnyitása nélkül | fejlesztői |

A `nodemon` helyett a Node beépített `node --watch` kapcsolóját használjuk (`npm run dev`),
így eggyel kevesebb függőség van.

## Hogyan halad egy kérés a szerveren?

```
Böngésző ──► app.js
              │ 1. helmet()           biztonsági fejlécek
              │ 2. express.json()     JSON törzs beolvasása (hibás JSON → 400)
              │ 3. /api  ──► routes/index.js ──► routes/health.routes.js ──► controllers/health.controller.js
              │ 4. express.static     frontend fájlok (index.html, css, js)
              │ 5. notFound           semmi sem illeszkedett → 404
              ▼ 6. errorHandler       minden hiba ide fut be → egységes JSON hibaválasz
```

A middleware-ek **sorrendben** futnak. Ha valamelyik válaszol, a későbbiek már nem futnak le.
Ha valaki hibát dob (`throw`), az Express egyenesen a hibakezelőhöz ugrik.

## A fontosabb fájlok

### `backend/src/server.js`
Csak elindítja a szervert (`app.listen`). Azért ilyen rövid, mert a tesztek nem ezt,
hanem az `app.js`-t töltik be: így nem kell portot nyitni a teszteléshez.

### `backend/src/app.js`
Itt áll össze az alkalmazás: melyik middleware milyen sorrendben fut.
Új API modul (pl. receptek) esetén ezt a fájlt nem kell módosítani, csak a `routes/index.js`-t.

### `backend/src/config/index.js`
Az egyetlen hely, ahol a `process.env`-t olvassuk. Alapértelmezett értékeket is ad,
így a program `.env` nélkül is elindul. A jelszavak a `.env`-ben vannak, ami a `.gitignore`
miatt nem kerül fel a GitHubra; helyette a `.env.example` mutatja, milyen változók kellenek.

### `backend/src/routes/` és `backend/src/controllers/`
- A **route** csak annyit mond meg, melyik URL-re melyik függvény fusson.
- A **controller** kezeli a HTTP kérést és küldi a választ.
- A 3. szakasztól jön a **service** (üzleti logika) és a **model** (SQL), így minden
  rétegnek egy feladata lesz. Ez a „felelősségek szétválasztása” (separation of concerns),
  ami a tiszta kód egyik alapelve.

### `backend/src/utils/AppError.js`
Saját hibaosztály, ami az `Error`-ból öröklődik (OOP: öröklődés). Ha a kódban például
`throw new AppError(404, 'NOT_FOUND', 'A recept nem található.')` szerepel, a hibakezelő
pontosan tudja, milyen státuszkóddal és üzenettel válaszoljon.

### `backend/src/middleware/errorHandler.js`
A központi hibakezelő. Két esetet különböztet meg:
- **Ismert hiba** (`AppError`): a megadott kódot és üzenetet küldi vissza.
- **Váratlan hiba** (pl. programhiba): 500-as kódot ad és általános üzenetet, a részleteket
  csak a szerver naplójába írja. Így a támadó nem lát belső információt.

Express 5 újdonsága, hogy az `async` függvényekben dobott hibákat is automatikusan elkapja,
ezért nem kell minden controllerbe `try/catch`.

### `frontend/js/main.js`
Mintapélda a REST API hívására `fetch`-csel. Az eredményt `textContent`-tel írja ki,
nem `innerHTML`-lel: így ha egy adat HTML-kódot tartalmazna, az nem fut le (XSS-védelem).

## Egységes válaszformátum

Sikeres válasz:
```json
{ "success": true, "data": { "status": "ok", "uptimeSeconds": 12, "timestamp": "2026-11-30T17:00:00.000Z" } }
```
Hibás válasz:
```json
{ "success": false, "error": { "code": "NOT_FOUND", "message": "Az útvonal nem található: GET /api/x" } }
```
A frontend így mindig ugyanúgy tudja eldönteni, sikerült-e a kérés.

## Hogyan teszteld?

1. `cd backend && npm install && npm run dev`
2. Böngészőben: <http://localhost:3000> – a „Szerverállapot” dobozban zölden kell látszania, hogy fut.
3. <http://localhost:3000/api/health> – JSON választ kell kapnod.
4. <http://localhost:3000/api/nincs-ilyen> – 404-es JSON hibát kell kapnod.
5. `npm test` – mind a 7 tesztnek zöldnek kell lennie.

## A tesztek (`backend/tests/`)

| Teszt | Mit ellenőriz? |
|---|---|
| health: 200 és JSON | a végpont működik és a válasz formátuma helyes |
| health: helmet | a biztonsági fejlécek jelen vannak, az `X-Powered-By` el van rejtve |
| ismeretlen útvonal | 404 és egységes JSON hiba |
| hibás JSON | 400 és `INVALID_JSON` kód |
| AppError | a hibakezelő a megadott kódot, üzenetet és részleteket adja vissza |
| váratlan async hiba | 500, és a belső hibaüzenet nem szivárog ki |
| főoldal | a frontend `index.html` kiszolgálása |

## Lehetséges vizsgakérdések

1. Mi a különbség az `app.js` és a `server.js` között, és miért van szétválasztva?
2. Mi az a middleware, és miért számít a sorrendjük?
3. Miért nem kerül fel a `.env` fájl a GitHubra?
4. Mit csinál a `helmet` csomag?
5. Miért nem küldjük vissza a kliensnek a váratlan hibák részleteit?
6. Mi a különbség a `textContent` és az `innerHTML` között biztonsági szempontból?
7. *(angolul)* What does the `/api/health` endpoint return and why is it useful?
