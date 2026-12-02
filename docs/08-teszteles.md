# 8. szakasz – Tesztelés és biztonság

Ez a dokumentum a ReceptTár **tesztterve**, **tesztesetei**, **valódi futtatási eredményei**
és **hibajegyzéke**. Csak olyan eredmény szerepel benne, amit ténylegesen lefuttattunk;
a futtatások teljes kimenete a [`teszteredmenyek/`](teszteredmenyek/) mappában van.

## 1. Összefoglaló

| Tesztfajta | Eszköz | Darab | Eredmény (2026.12.02.) |
|---|---|---|---|
| Egységtesztek (adatbázis nélkül) | Jest | 28 | **28 / 28 sikeres** |
| Adatbázis- és API-tesztek (integrációs) | Jest + Supertest + MariaDB | 148 | **148 / 148 sikeres** |
| – ebből célzott biztonsági tesztek | Jest + Supertest | 15 (és további esetek a modulok tesztjeiben) | sikeres |
| **Összesen** | | **176** | **176 / 176 sikeres** |
| Kódlefedettség (backend `src/`) | Jest `--coverage` | | **98,0 % sor, 87,9 % elágazás, 100 % függvény** |
| Böngészős ellenőrzés (12 oldal, asztali + mobil, vendég + admin) | Playwright | 28 oldalbetöltés | 0 JS hiba, 0 vízszintes görgetés |
| Végponttól végpontig folyamat mobil nézetben | Playwright | 12 lépés + 3 átirányítási eset | mind sikeres |

### Nem funkcionális követelmények ellenőrzése (2026.11.30.)

| Követelmény | Mérés | Eredmény |
|---|---|---|
| NF-01: 360 px-es telefontól 1920 px-es monitorig | Playwright: a 12 oldal 360 × 740 és 1920 × 1080 nézetben is, vendégként és adminként | 0 JS hiba, 0 vízszintes görgetés |
| NF-02: válaszidő helyi gépen 300 ms alatt | végpontonként 20 kérés a fejlesztői szerverre (8 recept tesztadattal) | átlag 1–5 ms, a leglassabb egyetlen kérés 33 ms (`GET /api/recipes`, első, „hideg” kérés) |


## 2. Tesztterv

### 2.1 Cél
Igazolni, hogy a ReceptTár teljesíti a [követelményspecifikáció](requirements.md) funkcionális (F-xx),
nem funkcionális (NF-xx) és biztonsági (B-xx) követelményeit, asztali és mobil nézetben is.

### 2.2 Tesztszintek

| Szint | Mit tesztel? | Hol van? | Futtatás |
|---|---|---|---|
| **Egységteszt** | egy függvény vagy middleware önmagában (adagkalkulátor, jogosultság, hibakezelés, rate limit) | `backend/tests/*.test.js` | `npm test` |
| **Integrációs / API-teszt** | a teljes kérés útja: útvonal → validáció → végpont (SQL) → valódi adatbázis → JSON válasz | `backend/tests/integration/*.test.js` | `npm run test:db` |
| **Adatbázis-teszt** | megszorítások (UNIQUE, CHECK, FOREIGN KEY, CASCADE, RESTRICT) | `tests/integration/database.test.js` | `npm run test:db` |
| **Biztonsági teszt** | támadási kísérletek: SQL injection, XSS, CSRF, jogosultság megkerülése, túl nagy kérés | `tests/integration/security.api.test.js` és a modulok tesztjei | `npm run test:db` |
| **Rendszerteszt (felület)** | oldalak betöltése, űrlapok, teljes felhasználói folyamat a böngészőben | Playwright szkript + kézi tesztesetek (lent) | kézi / Playwright |

### 2.3 Tesztkörnyezet
- Node.js 22.23, Jest 30, Supertest 7.
- Adatbázis: MariaDB 11.4 és MariaDB 10.4 (a XAMPP-ban lévő főverzió), Dockerben; a teljes tesztcsomag mindkettőn sikeres (2026.12.02., a 8 táblás séma után is).
- **Külön tesztadatbázis:** `recipehub_test`. Minden tesztfájl elején `resetDatabase()` újratölti a
  sémát és a tesztadatokat, így a tesztek egymástól függetlenek, és a fejlesztői `recipehub` adatbázist
  nem módosítják.
- Böngésző: Chromium (Playwright), asztali nézet 1280 × 800, mobil nézet 390 × 844 (iPhone 12–14 méret).

### 2.4 Módszer
Minden API-végpontra legalább három esetet vizsgálunk:
1. **sikeres eset** (helyes adatok, jogosult felhasználó) – 200 / 201 / 204;
2. **hibás bemenet** – 400 mezőnkénti hibaüzenettel;
3. **jogosulatlan hozzáférés** – vendégként 401, más felhasználóként 403 (vagy 404, ha azt sem szabad elárulni, hogy létezik).

Határérték-elemzés (pl. értékelés 0, 1, 5, 6; adagszám 0, 1, 50, 51; hozzászólás 1 és 1001 karakter)
és ekvivalencia-osztályok (vendég / felhasználó / szerző / admin) alapján választottuk a teszteseteket.

### 2.5 Belépési és kilépési feltétel
- Belépés: a kód lefordul, a szerver elindul, az adatbázis-séma betölthető.
- Kilépés (kész): **minden automatizált teszt sikeres**, a böngészős ellenőrzésben 0 JavaScript-hiba,
  és a hibajegyzékben nincs nyitott hiba.

### 2.6 Futtatás

```bash
cd backend
npm test               # 28 egységteszt, adatbázis nélkül (~1 mp)
npm run test:db        # 148 adatbázis- és API-teszt a recipehub_test adatbázison (~5 mp)
npm run test:coverage  # mind a 176 teszt + lefedettségi jelentés (HTML: backend/coverage/index.html)
```

XAMPP-nál a MySQL-nek futnia kell; a `.env` adatbázis-beállításait használja, csak az adatbázis neve más.

## 3. Automatizált tesztek fájlonként

| Fájl | Tesztek | Fő ellenőrzések |
|---|---|---|
| `health.test.js` | 3 | állapot-végpont 200 / 503, helmet fejlécek |
| `errors.test.js` | 7 | 404 JSON, hibás JSON 400, hiba() válasz, váratlan hiba 500 belső részletek nélkül, adatbázis-hibák érthető 503-as üzenettel |
| `auth.middleware.test.js` | 8 | `csakBejelentkezve`, `csakAdmin`, szerző/admin jogosultság (`modosithatja`) |
| `rateLimit.test.js` | 1 | a korlát után 429 |
| `portion.test.js` | 9 | adagkalkulátor: felezés, növelés, „ízlés szerint”, kerekítés |
| `integration/database.test.js` | 16 | 8 tábla, tesztadatok, UNIQUE, CHECK, csak hozzászólás (score NULL), FK, CASCADE (recept és felhasználó törlése), RESTRICT, bcrypt hash, indulási ellenőrzés (hiányzó tábla) |
| `integration/auth.api.test.js` | 24 | SameSite=Strict cookie, regisztráció, belépés, kijelentkezés, lejárt munkamenet, egyszerre egy munkamenet, letiltás, profil, jelszócsere |
| `integration/recipes.api.test.js` | 31 | lista, keresés, szűrés, rendezés, lapozás, CRUD, validáció, jogosultság |
| `integration/categories.api.test.js` | 18 | kategóriák (admin), alapanyag-kereső, új alapanyag felvétele (401 / 201 / 200 duplikátum nélkül / 400) |
| `integration/social.api.test.js` | 29 | kedvencek, értékelés, hozzászólás (receptenként egy, felülírás), az értékelés és a hozzászólás egymástól függetlenül törölhető, moderáció, admin |
| `integration/extras.api.test.js` | 15 | alapanyag alapú keresés, adagszám, bevásárlólista (összevonás, más tételei 404) |
| `integration/security.api.test.js` | 15 | SQL injection, XSS, fejlécek, cookie-k, érzékeny adatok, túl nagy kérés, jogosultság megkerülése |

A tesztek nevei magyarul vannak, és pontosan leírják az elvárt viselkedést; a teljes lista a
[`teszteredmenyek/egysegtesztek.txt`](teszteredmenyek/egysegtesztek.txt) és
[`teszteredmenyek/integracios-tesztek.txt`](teszteredmenyek/integracios-tesztek.txt) fájlban van.

### Példa: egy API-teszt felépítése (Arrange – Act – Assert)

```js
test('saját receptet nem lehet értékelni (403)', async () => {
  // Arrange: a 7-es recept szerzője Anna
  // Act: megpróbálja értékelni
  const res = await request(app).put('/api/recipes/7/rating').set(asUser(USERS.anna)).send({ score: 5 });
  // Assert: a szerver elutasítja, egységes hibaformátummal
  expect(res.status).toBe(403);
  expect(res.body.error.code).toBe('OWN_RECIPE');
});
```

## 4. Biztonsági vizsgálat

| Követelmény | Támadás / kockázat | Védekezés a kódban | Bizonyító teszt |
|---|---|---|---|
| B-01 | ellopott adatbázisból jelszavak | bcrypt, 10-es költség (`routes/auth.js`) | `database.test.js`: „a jelszavak bcrypt hash-ként…”; `auth.api`: „bcrypt hash-ként kerül…” |
| B-02 | munkamenet ellopása JavaScriptből | `HttpOnly`, `SameSite=Strict` cookie, élesben `Secure`; az adatbázisban csak a token SHA-256 hash-e | `security.api`: „HttpOnly és SameSite”; `auth.api`: „csak hash-elve tároljuk” |
| B-03 | CSRF (idegen oldal a felhasználó nevében küld kérést) | a munkamenet-cookie `SameSite=Strict`, így idegen oldalról nem megy vele a kérés | `auth.api`: „SameSite=Strict…”, „cookie nélküli adatmódosító kérés… 401”; `security.api` cookie-teszt |
| B-04 | más receptjének / listájának módosítása az azonosító átírásával | szerveroldali jogosultság minden végpontban (`modosithatja`, `keresTetel` csak a saját tételt találja meg) | `recipes.api`, `social.api`, `extras.api` 403/404 tesztjei; `security.api` |
| B-05 | SQL injection | kizárólag `?` paraméteres lekérdezés; a rendezés csak engedélyezett listából | `security.api`: `' OR 1=1 --`, `DROP TABLE`, rendezési paraméter; `recipes.api`: „SQL injection kísérlet is” |
| B-06 | hibás / rosszindulatú bemenet | express-validator minden végponton, a végpont csak a szükséges mezőket veszi ki a `req.body`-ból | minden modul 400-as tesztjei; „szerepkört nem lehet regisztrációkor megadni” |
| B-07 | tárolt XSS (szkript a hozzászólásban) | a frontend `textContent`-tel ír ki; CSP: `script-src 'self'`, `script-src-attr 'none'` | `security.api`: XSS + CSP; böngészőben: `<b>` hozzászólás szövegként jelent meg |
| B-08 | jelszó-próbálgatás | 15 percenként 10 belépési / regisztrációs kísérlet IP-nként, utána 429 | `rateLimit.test.js` |
| B-09 | clickjacking, MIME-sniffing | helmet fejlécek, `X-Powered-By` kikapcsolva | `health.test.js`, `security.api` |
| B-10 | titkok kiszivárgása | `.env` a `.gitignore`-ban; a backend mappa nincs kiszolgálva | `security.api`: „a .env … nem tölthető le” |
| B-11 | belső részletek a hibaüzenetben | központi hibakezelő: ismeretlen hibára csak „Váratlan szerverhiba” | `errors.test.js`: „500-at ad, belső részletek nélkül” |
| – | felhasználók felderítése belépéskor | rossz jelszó és nem létező e-mail ugyanazt a választ adja, azonos idő alatt (dummy bcrypt) | `auth.api`: „ugyanazt a 401-es hibát adja” |
| – | nyílt átirányítás (`?next=https://gonosz.hu`) | `safeNextUrl` csak `/`-rel kezdődő belső címet enged | böngészőben ellenőrizve: a főoldalra irányít |
| – | túl nagy kérés (szerver lassítása) | `express.json` 100 kB korlát → 413 | `security.api`: „100 kB-nál nagyobb kéréstörzs: 413” |

## 5. Kézi (felületi) tesztesetek

Az alábbi eseteket a Playwright szkript **ténylegesen végrehajtotta** 2026.11.30-án mobil nézetben
(390 × 844), frissen regisztrált felhasználóként (K-14–K-15-ben Péterként, K-16-ban adminként is). A „Valódi telefon” oszlopot a
csapatnak kell kitöltenie a vizsga előtt (Chrome DevTools eszköz-emulációval és saját telefonon).

| # | Lépés | Elvárt eredmény | Playwright | Valódi telefon |
|---|---|---|---|---|
| K-01 | Regisztráció helyes adatokkal | létrejön a fiók, bejelentkezve a „Profilom” oldalra kerül | ✓ sikeres | |
| K-02 | Regisztráció `x y` felhasználónévvel, `rossz` e-maillel, 1 karakteres jelszóval | a mezők alatt hibaüzenet, a mező `aria-invalid`, nem jön létre fiók | ✓ sikeres | |
| K-03 | Recept oldalon a „Kedvencekhez” gomb | kitöltött szív, értesítés | ✓ sikeres | |
| K-04 | Más receptjének értékelése 4 csillaggal | a csillagok és az átlag frissül | ✓ sikeres | |
| K-05 | Hozzászólás `<b>Nagyon</b> finom lett!` szöveggel | a szöveg szó szerint jelenik meg, nem félkövéren | ✓ sikeres | |
| K-06 | Adagkalkulátor „Kevesebb adag” (−) gomb | 6 helyett 5 adag, minden mennyiség arányosan változik | ✓ sikeres | |
| K-07 | „Bevásárlólistára” gomb | létrejön a „Gulyásleves (5 adag)” lista az átszámolt mennyiségekkel | ✓ sikeres | |
| K-08 | Egy tétel kipipálása a listán | a számláló „1 / 10 tétel kész” | ✓ sikeres | |
| K-09 | Kedvencek oldal | a mentett recept kártyája látszik | ✓ sikeres | |
| K-10 | Új recept feltöltése (cím, leírás, 1 hozzávaló, 1 lépés) | a recept oldalára irányít, minden adat látszik | ✓ sikeres | |
| K-11 | Új recept 1 karakteres címmel | mezőnkénti hibaüzenetek, nem mentődik | ✓ sikeres | |
| K-12 | „Mi van itthon?”: paradicsom + zöldpaprika kiválasztása javaslatból | illeszkedő receptek „x / y megvan” jelöléssel, a hiányzókkal | ✓ sikeres | |
| K-13 | Kijelentkezés a felhasználói menüből | a főoldalra kerül vendégként | ✓ sikeres | |
| K-14 | Kijelentkezve a `/favorites.html` megnyitása | a belépő oldalra irányít, belépés után vissza a kedvencekhez | ✓ sikeres | |
| K-15 | Belépés `?next=//evil.example`, `?next=https://evil.example`, `?next=/favorites.html` címmel | az első kettő a főoldalra, a harmadik a kedvencekhez visz | ✓ sikeres (3/3) | |
| K-16 | Mind a 12 oldal megnyitása asztali (1280 px) és mobil (390 px) nézetben, vendégként és adminként | nincs JavaScript-hiba, nincs vízszintes görgetősáv | ✓ 28/28 betöltés | |
| K-17 | Bejárás csak billentyűzettel (Tab, Enter) | minden gomb elérhető, látható fókuszkeret | – nem automatizált | |
| K-18 | Admin: felhasználó letiltása | a felhasználó állapota „Letiltva”, nem tud belépni | API-teszttel igazolva | |
| K-19 | 10-nél több belépési / regisztrációs kísérlet 15 percen belül | „Túl sok próbálkozás” üzenet (429) | ✓ a fejlesztői szerveren a tesztelés közben magától előjött | |
| K-20 | Receptszerkesztő: „papr” begépelése, ↓ ↓ Enter, majd „Kókusz   Reszelék” és a „+ Új alapanyag” sor (2026.12.01., asztali és mobil nézetben) | gépelésre szűrt, kiemelt javaslatok; Enter a kijelölt alapanyagot választja és nem küldi be az űrlapot; Esc bezár; az új alapanyag „kókusz reszelék” néven mentődik és utána a javaslatok között szerepel | ✓ sikeres (0 JS hiba, nincs vízszintes görgetés) | |
| K-21 | Az adatbázis egyszerűsítése után (2026.12.02., asztali és mobil nézetben): recept oldalon „Bevásárlólistára”, kétszeri hozzászólás, 4 csillag; a bevásárlólistán kipipálás, „Kipipáltak törlése”, saját tétel, majd minden tétel törlése; adminként kategória felvétele és törlése | a hozzávalók a listára kerülnek; a második hozzászólás felülírja az elsőt, mellette a 4 csillag; a lista és az üres állapot helyesen jelenik meg; a kategória megjelenik, majd törlődik | ✓ sikeres (0 JS hiba, nincs vízszintes görgetés; a 14 oldal betöltése is hibátlan) | |

A K-02 lépésnél a böngésző konzolján egy „400 (Bad Request)” sor jelenik meg: ez a szándékosan hibás
regisztráció válasza, nem programhiba.

Képernyőképek a [05-frontend.md](05-frontend.md#képernyőképek) dokumentumban.

## 6. Hibajegyzék

A fejlesztés és a tesztelés során **ténylegesen megtalált** hibák. Mind javítva, mindegyikre van
azóta teszt vagy ellenőrzés, ami a hiba visszatérését jelezné.

| # | Hiba | Hogyan derült ki? | Ok | Javítás | Állapot |
|---|---|---|---|---|---|
| H-01 | Az SQL dump nem tölthető be XAMPP-on (MariaDB 10.4): szintaxishiba az első sorban | a dump betöltése régebbi szerverre | az újabb `mariadb-dump` egy `/*M!999999\- enable the sandbox mode */` sort ír az elejére | a sort a dump készítésekor eltávolítjuk | javítva |
| H-02 | Az alapanyagkereső találatainál a „megvan / összes” szám `null` volt | `extras.api` integrációs teszt | a közös `SELECT_RECIPE` lekérdezés nem tartalmazta az allekérdezés oszlopait | `/*EXTRA_COLUMNS*/` helyőrző a közös lekérdezésben | javítva |
| H-03 | Vendégként minden oldalon piros hiba a böngésző konzolján | Playwright böngészős ellenőrzés | a `GET /api/auth/me` vendégnek 401-et adott, pedig ez nem hiba | vendégnek `200` és `data: null`; tesztek frissítve | javítva |
| H-04 | Az ikonok (pl. kitöltött szív, csillag) nem színeződtek ki | képernyőkép | az `icons.svg`-ben lévő `<style>` `fill: none` szabálya felülírta az oldal CSS-ét | a stílus átkerült a `style.css` `.icon` szabályába | javítva |
| H-05 | Mobilon (390 px) vízszintesen görgethető volt a fejléc | Playwright: `scrollWidth > clientWidth` mérés | a „Bejelentkezés”, „Regisztráció” gomb és a kereső nem fért el | mobilon a belépés az alsó menüben van, a kereső gomb csak ikon | javítva |
| H-06 | A bevásárlólisták oldalon az „Új lista” gomb üresnek látszott | képernyőkép | a `.list-nav button` szelektor a beágyazott gombot is formázta | szűkebb szelektor: `.list-nav > button` | javítva |
| H-07 | 100 kB-nál nagyobb kérésre 500 „Váratlan szerverhiba” | `security.api` teszt (8. szakasz) | a hibakezelő nem ismerte az `entity.too.large` hibatípust | `413 PAYLOAD_TOO_LARGE` válasz | javítva |
| H-08 | Rossz tesztelvárás: a „paprika” keresés a „zöldpaprika” receptet is adta | integrációs teszt bukott | **a teszt** volt hibás: a keresés szándékosan a név bármely részére illeszkedik | a teszt javítva, a viselkedés dokumentálva | javítva (teszthiba) |
| H-09 | Az egyszerűsítés után a „Mi van itthon?” keresés 500-as hibát adott | `extras.api` teszt bukott (2026.12.01.) | a MariaDB nem engedi a `HAVING`-ben számolt `total` aliast egy `ORDER BY` kifejezésben (`total - matched`) | `ORDER BY matched DESC, total ASC` (azonos egyezésnél ugyanaz a sorrend) | javítva |

**Ismert korlátok** (nem hibák, tudatos döntések): a receptképek URL-ként adhatók meg (nincs feltöltés);
a rate limit a szerver memóriájában tárolódik, így újraindításkor nullázódik; a CSP engedi az inline
*stílust* (`style-src 'unsafe-inline'`, a helmet alapbeállítása), de a szkriptet nem.

## 7. Lehetséges vizsgakérdések

1. Mi a különbség az egységteszt és az integrációs teszt között? Mondj példát mindkettőre a projektből!
2. Miért külön adatbázison futnak a tesztek? Mit csinál a `resetDatabase()`?
3. Mi a határérték-elemzés? Milyen határértékeket teszteltetek az értékelésnél?
4. Mit jelent a 98%-os kódlefedettség? Jelenti-e, hogy nincs hiba a programban?
5. Hogyan teszteltétek, hogy az SQL injection nem működik?
6. Mondj egy hibát a hibajegyzékből: hogyan derült ki, mi volt az oka, és hogyan javítottátok?
7. *(angolul)* How did you test the security of the application?
