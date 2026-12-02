# 4. szakasz – Regisztráció és hitelesítés (magyarázat a csapatnak)

> **Frissítés (2026.12.01.):** a backendet a csapat tudásszintjéhez egyszerűsítettük, az iskolai
> Express feladatok mintájára (témánként egy router fájl, külön validation fájl, `findItem`-szerű
> middleware). A régi `controllers/`, `services/`, `models/`, `utils/` mappák megszűntek.
> Részletesen: [backend-learning.md](backend-learning.md).

Ebben a szakaszban elkészült a felhasználói rendszer: regisztráció, bejelentkezés, kijelentkezés,
saját és nyilvános profil, jelszócsere, valamint a hozzá tartozó biztonsági védelmek.

## Végpontok

| Metódus | Útvonal | Ki hívhatja? | Leírás |
|---|---|---|---|
| POST | `/api/auth/register` | bárki | regisztráció, utána be is jelentkeztet (201) |
| POST | `/api/auth/login` | bárki | bejelentkezés (200), hibásnál 401, letiltottnál 403 |
| POST | `/api/auth/logout` | bárki | kijelentkezés (204) |
| GET | `/api/auth/me` | bejelentkezett | ki vagyok? (a frontend ebből tudja, mit mutasson) |
| GET | `/api/users/me` | bejelentkezett | saját profil |
| PUT | `/api/users/me` | bejelentkezett | profil módosítása (név, bemutatkozás) |
| PUT | `/api/users/me/password` | bejelentkezett | jelszócsere (204) |
| GET | `/api/users/:id` | bárki | nyilvános profil (e-mail cím nélkül) |

Regisztráció törzse: `{ "username": "tesztelek", "email": "elek@example.com", "password": "Titkos123", "displayName": "Teszt Elek" }`
Bejelentkezés törzse: `{ "email": "anna@example.com", "password": "Jelszo123!" }`

Szabályok: felhasználónév 3–30 karakter (betű, szám, `.`, `_`); jelszó 8–72 karakter, legalább egy betűvel és egy számmal.

## A bejelentkezés teljes folyamata

```
1. Bejelentkezés: POST /api/auth/login  { email, password }
2. Szerver (routes/auth.js):
   b) rate limit: 15 percen belül 10-nél több próbálkozás? → 429
   c) validáció: érvényes e-mail, van jelszó? → 400
   d) bcrypt.compare(jelszó, tárolt hash) → ha rossz: 401 "Hibás e-mail cím vagy jelszó."
   e) letiltott fiók? → 403
   f) új munkamenet: véletlen token (32 bájt) → az adatbázisba a SHA-256 hash-e kerül
      a users tábla session_token mezőjébe, lejárati idővel (session_expires, alapból 7 nap).
      Egy felhasználónak egyszerre egy munkamenete van: új belépéskor a régi token érvénytelen lesz.
   g) Set-Cookie: rh_session=<token>; HttpOnly; SameSite=Strict; (élesben Secure)
3. Minden további kérésnél a böngésző automatikusan küldi a cookie-t.
   A betoltFelhasznalo middleware (middleware/felhasznalo.js): token → hash → users tábla (session_token, session_expires) → req.user
4. Kijelentkezés: a session_token NULL lesz, a cookie törlődik. A régi token többé nem működik.
```

## Biztonsági megoldások és miért

| Megoldás | Hol? | Mi ellen véd? |
|---|---|---|
| **bcrypt** jelszó-hash (10 kör, beépített „salt”) | `routes/auth.js` | adatbázis-szivárgásnál a jelszavak nem olvashatók vissza, és lassú a feltörésük |
| **HttpOnly** cookie | `routes/auth.js` | a JavaScript nem éri el a munkamenetet, így XSS-sel sem lopható el |
| **SameSite=Strict** cookie (CSRF elleni védelem) | `routes/auth.js` | idegen oldalról indított kéréshez a böngésző nem küldi a cookie-t, így más nem tud a felhasználó nevében adatot módosítani |
| **Secure** cookie élesben | `NODE_ENV=production` | csak HTTPS-en utazik a token |
| **Szerveroldali munkamenet**, a token csak hash-elve tárolva | `users.session_token` | kijelentkezéskor/letiltáskor azonnal érvénytelen; DB-szivárgásból nem lehet belépni |
| **Rate limit** (10 kísérlet / 15 perc / IP) | `middleware/korlat.js` | jelszó-próbálgatás (brute force) |
| **Egységes hibaüzenet** rossz e-mail és rossz jelszó esetén, + „ál” bcrypt összehasonlítás | `routes/auth.js` | nem derül ki, hogy egy e-mail regisztrálva van-e |
| **Egyszerre egy munkamenet**: új belépéskor a régi eszköz kijelentkezik | `routes/auth.js` | egy ellopott munkamenet a következő belépéskor elveszik |
| **Letiltott felhasználó** nem tud belépni, a meglévő munkamenete is megszűnik | `middleware/felhasznalo.js`, `routes/admin.js` | moderáció |
| **Szerepkör nem állítható** a kérésből (a végpont csak a szükséges mezőket veszi ki a `req.body`-ból) | `routes/auth.js` | jogosultság-emelés |
| **Jogosultság a szerveren**: saját recept, admin műveletek | `middleware/jogosultsag.js`, `routes/receptek.js` | más adatainak módosítása |

### Miért nem JWT?
A JWT-t nem lehet „visszavonni”: amíg le nem jár, érvényes, akkor is, ha a felhasználó kijelentkezett
vagy letiltották. Az adatbázisban tárolt munkamenet egyszerűbb, és azonnal érvényteleníthető.

### Mi az a CSRF, és miért kell?
Ha be vagy jelentkezve a ReceptTárra, és meglátogatsz egy rosszindulatú oldalt, az az oldal küldhetne
egy `DELETE /api/recipes/5` kérést a nevedben, mert a böngésző a cookie-t automatikusan hozzácsatolja.
A `SameSite=Strict` beállítás ezt akadályozza meg: a böngésző a cookie-t csak akkor küldi el, ha a kérés
a mi oldalunkról indul. Idegen oldalról a kérés vendégként érkezik, és a védett végpontok 401-et adnak.
(Korábban ehhez külön CSRF tokent is használtunk, de a csapat tudásszintjéhez egyszerűsítettük:
a mai böngészőkben a `SameSite=Strict` cookie önmagában is megvédi az oldalt.)

## Kipróbálás Postmannel

1. `POST /api/auth/login` törzs: `{ "email": "anna@example.com", "password": "Jelszo123!" }`
2. A Postman megjegyzi a cookie-kat, így ezután a `GET /api/auth/me` és a recept-műveletek működnek.

## Tesztelés

| Fájl | Mit ellenőriz? |
|---|---|
| `tests/integration/auth.api.test.js` | valódi cookie-kkal: SameSite=Strict cookie, regisztráció, foglalt adatok, hibás adatok, szerepkör nem állítható, bejelentkezés, egységes hibaüzenet, token hash-elve tárolva, kijelentkezés után a régi cookie érvénytelen, lejárt munkamenet, letiltott felhasználó, profil, jelszócsere, végponttól végpontig recept létrehozás |
| `tests/rateLimit.test.js` | a próbálkozási korlát után 429 |
| `tests/auth.middleware.test.js` | `csakBejelentkezve`, `csakAdmin`, `modosithatja` |

**Eredmény:** a legfrissebb futtatás a [08-teszteles.md](08-teszteles.md) dokumentumban.

## Lehetséges vizsgakérdések

1. Hogyan tároljátok a jelszavakat? Miért nem elég egy sima SHA-256 hash?
2. Mi a különbség a hitelesítés (authentication) és a jogosultságkezelés (authorization) között?
3. Mi az a HttpOnly cookie, és mi ellen véd?
4. Mi az a CSRF támadás, és hogyan véd ellene a `SameSite=Strict` cookie?
5. Miért ugyanaz a hibaüzenet rossz e-mail és rossz jelszó esetén?
6. Mi történik kijelentkezéskor a szerveren?
7. Miért nem JWT-t használtatok?
8. Mi történik, ha valaki 11-szer próbál bejelentkezni 15 percen belül?
9. *(angolul)* How does the server know which user sent a request?
