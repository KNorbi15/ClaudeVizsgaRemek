# 4. szakasz – Regisztráció és hitelesítés (magyarázat a csapatnak)

Ebben a szakaszban elkészült a felhasználói rendszer: regisztráció, bejelentkezés, kijelentkezés,
saját és nyilvános profil, jelszócsere, valamint a hozzá tartozó biztonsági védelmek.

## Végpontok

| Metódus | Útvonal | Ki hívhatja? | Leírás |
|---|---|---|---|
| GET | `/api/auth/csrf` | bárki | CSRF token lekérése (a cookie-ban is megkapja) |
| POST | `/api/auth/register` | bárki | regisztráció, utána be is jelentkeztet (201) |
| POST | `/api/auth/login` | bárki | bejelentkezés (200), hibásnál 401, letiltottnál 403 |
| POST | `/api/auth/logout` | bárki | kijelentkezés (204) |
| GET | `/api/auth/me` | bejelentkezett | ki vagyok? (a frontend ebből tudja, mit mutasson) |
| GET | `/api/users/me` | bejelentkezett | saját profil |
| PUT | `/api/users/me` | bejelentkezett | profil módosítása (név, bemutatkozás, profilkép URL) |
| PUT | `/api/users/me/password` | bejelentkezett | jelszócsere (204) |
| GET | `/api/users/:id` | bárki | nyilvános profil (e-mail cím nélkül) |

Regisztráció törzse: `{ "username": "tesztelek", "email": "elek@example.com", "password": "Titkos123", "displayName": "Teszt Elek" }`
Bejelentkezés törzse: `{ "email": "anna@example.com", "password": "Jelszo123!" }`

Szabályok: felhasználónév 3–30 karakter (betű, szám, `.`, `_`); jelszó 8–72 karakter, legalább egy betűvel és egy számmal.

## A bejelentkezés teljes folyamata

```
1. A böngésző megnyitja az oldalt → a szerver ad egy rh_csrf cookie-t (véletlen token).
2. Bejelentkezés: POST /api/auth/login  +  X-CSRF-Token fejléc (= az rh_csrf cookie értéke)
3. Szerver:
   a) verifyCsrf: egyezik a fejléc és a cookie? ha nem → 403
   b) rate limit: 15 percen belül 10-nél több próbálkozás? → 429
   c) validáció: érvényes e-mail, van jelszó? → 400
   d) bcrypt.compare(jelszó, tárolt hash) → ha rossz: 401 "Hibás e-mail cím vagy jelszó."
   e) letiltott fiók? → 403
   f) új munkamenet: véletlen token (32 bájt) → az adatbázisba a SHA-256 hash-e kerül
      a sessions táblába lejárati idővel (alapból 7 nap)
   g) Set-Cookie: rh_session=<token>; HttpOnly; SameSite=Lax; (élesben Secure)
4. Minden további kérésnél a böngésző automatikusan küldi a cookie-t.
   A currentUser middleware: token → hash → sessions + users tábla → req.user
5. Kijelentkezés: a sessions sor törlődik, a cookie törlődik. A régi token többé nem működik.
```

## Biztonsági megoldások és miért

| Megoldás | Hol? | Mi ellen véd? |
|---|---|---|
| **bcrypt** jelszó-hash (10 kör, beépített „salt”) | `auth.service.js` | adatbázis-szivárgásnál a jelszavak nem olvashatók vissza, és lassú a feltörésük |
| **HttpOnly** cookie | `auth.controller.js` | a JavaScript nem éri el a munkamenetet, így XSS-sel sem lopható el |
| **SameSite=Lax** cookie | `auth.controller.js` | idegen oldalról indított POST kéréshez a böngésző nem küldi a cookie-t |
| **Secure** cookie élesben | `NODE_ENV=production` | csak HTTPS-en utazik a token |
| **CSRF token** (double submit cookie) | `middleware/csrf.js` | idegen oldal nem tud a felhasználó nevében adatot módosítani |
| **Szerveroldali munkamenet**, a token csak hash-elve tárolva | `sessions` tábla | kijelentkezéskor/letiltáskor azonnal érvénytelen; DB-szivárgásból nem lehet belépni |
| **Rate limit** (10 kísérlet / 15 perc / IP) | `middleware/rateLimit.js` | jelszó-próbálgatás (brute force) |
| **Egységes hibaüzenet** rossz e-mail és rossz jelszó esetén, + „ál” bcrypt összehasonlítás | `auth.service.js` | nem derül ki, hogy egy e-mail regisztrálva van-e |
| **Jelszócsere után** a többi eszközön kijelentkeztetés | `auth.service.js` | ha valaki ellopta a munkamenetet, elveszíti |
| **Letiltott felhasználó** nem tud belépni, a meglévő munkamenete is megszűnik | `session.model.js` | moderáció |
| **Szerepkör nem állítható** a kérésből (`role` mező eldobva) | `validators/`, `matchedData` | jogosultság-emelés |
| **Jogosultság a szerveren**: saját recept, admin műveletek | `middleware/auth.js`, `recipe.service.js` | más adatainak módosítása |

### Miért nem JWT?
A JWT-t nem lehet „visszavonni”: amíg le nem jár, érvényes, akkor is, ha a felhasználó kijelentkezett
vagy letiltották. Az adatbázisban tárolt munkamenet egyszerűbb, és azonnal érvényteleníthető.

### Mi az a CSRF, és miért kell?
Ha be vagy jelentkezve a ReceptTárra, és meglátogatsz egy rosszindulatú oldalt, az az oldal küldhetne
egy `DELETE /api/recipes/5` kérést a nevedben, mert a böngésző a cookie-t automatikusan hozzácsatolja.
A CSRF token ezt akadályozza meg: a kérésnek tartalmaznia kell egy fejlécet, amit csak a mi oldalunk
JavaScriptje tud kiolvasni a cookie-ból.

## Kipróbálás Postmannel

1. `GET http://localhost:3000/api/auth/csrf` → a válaszban lévő `csrfToken` értékét másold ki.
2. Minden POST/PUT/DELETE kérésnél add hozzá a fejlécet: `X-CSRF-Token: <token>`.
3. `POST /api/auth/login` törzs: `{ "email": "anna@example.com", "password": "Jelszo123!" }`
4. A Postman megjegyzi a cookie-kat, így ezután a `GET /api/auth/me` és a recept-műveletek működnek.

## Tesztelés

| Fájl | Mit ellenőriz? |
|---|---|
| `tests/integration/auth.api.test.js` | valódi cookie-kkal és CSRF tokennel: regisztráció, foglalt adatok, hibás adatok, szerepkör nem állítható, bejelentkezés, egységes hibaüzenet, token hash-elve tárolva, kijelentkezés után a régi cookie érvénytelen, lejárt munkamenet, letiltott felhasználó, profil, jelszócsere, végponttól végpontig recept létrehozás |
| `tests/rateLimit.test.js` | a próbálkozási korlát után 429 |
| `tests/auth.middleware.test.js` | `requireAuth`, `requireRole`, `canModify` |

**Eredmény (2026.11.30.):** `npm test` 17/17, `npm run test:db` 76/76 sikeres.

## Lehetséges vizsgakérdések

1. Hogyan tároljátok a jelszavakat? Miért nem elég egy sima SHA-256 hash?
2. Mi a különbség a hitelesítés (authentication) és a jogosultságkezelés (authorization) között?
3. Mi az a HttpOnly cookie, és mi ellen véd?
4. Mi az a CSRF támadás, és hogyan védekeztek ellene?
5. Miért ugyanaz a hibaüzenet rossz e-mail és rossz jelszó esetén?
6. Mi történik kijelentkezéskor a szerveren?
7. Miért nem JWT-t használtatok?
8. Mi történik, ha valaki 11-szer próbál bejelentkezni 15 percen belül?
9. *(angolul)* How does the server know which user sent a request?
