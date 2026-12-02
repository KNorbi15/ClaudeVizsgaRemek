# ReceptTár – Követelményspecifikáció

> 0. szakasz eredménye. Ez a dokumentum a fejlesztés alapja: minden későbbi szakasz ehhez igazodik.
> Ha valami változik, ezt a fájlt is frissíteni kell.

## 1. A projekt célja

A ReceptTár egy reszponzív, receptmegosztó webalkalmazás. A felhasználók recepteket tölthetnek fel,
böngészhetnek és kereshetnek (akár a hűtőben lévő alapanyagok alapján is), kedvencekbe menthetik,
értékelhetik és kommentelhetik őket, a hozzávalókból pedig bevásárlólistát készíthetnek.

**Milyen valódi problémát old meg?** A receptek ma szét vannak szórva (füzetek, képernyőképek,
közösségi média). A ReceptTár egy helyre gyűjti őket, kereshetővé teszi, és a főzés előtti
teendőket (adag átszámítása, bevásárlás) is támogatja.

**Célcsoport:** otthon főző fiatalok és családok, akik telefonon és számítógépen is használnák.

## 2. Felhasználói szerepkörök

| Szerepkör | Leírás | Fő jogosultságok |
|---|---|---|
| Vendég | Nincs bejelentkezve | Receptek böngészése, keresése, megtekintése; regisztráció, bejelentkezés |
| Felhasználó (`user`) | Regisztrált, bejelentkezett | Minden, amit a vendég, plusz: saját receptek létrehozása, szerkesztése, törlése; kedvencek; értékelés; hozzászólás; bevásárlólista; saját profil szerkesztése |
| Adminisztrátor (`admin`) | Moderátor | Minden, amit a felhasználó, plusz: bármely recept vagy hozzászólás törlése, kategóriák kezelése, felhasználók listázása és letiltása |

## 3. Funkcionális követelmények

Jelölés: **A** = alapfunkció (kötelező a vizsgára), **E** = extra funkció (ha marad idő).

### 3.1 Felhasználókezelés
| Azonosító | Követelmény | Típus |
|---|---|---|
| F-01 | Regisztráció felhasználónévvel, e-mail címmel és jelszóval | A |
| F-02 | Bejelentkezés e-mail címmel és jelszóval | A |
| F-03 | Kijelentkezés | A |
| F-04 | Saját profil megtekintése és szerkesztése (név, bemutatkozás) | A |
| F-05 | Más felhasználók nyilvános profiljának és receptjeinek megtekintése | A |
| F-06 | Jelszó módosítása a régi jelszó megadásával | E |

### 3.2 Receptek
| Azonosító | Követelmény | Típus |
|---|---|---|
| F-10 | Receptek listázása lapozással | A |
| F-11 | Recept részleteinek megtekintése (hozzávalók, lépések, idő, adag, nehézség, kép) | A |
| F-12 | Új recept létrehozása (bejelentkezve) | A |
| F-13 | Saját recept szerkesztése | A |
| F-14 | Saját recept törlése | A |
| F-15 | Kategóriák (pl. leves, főétel, desszert) szerinti szűrés | A |
| F-16 | Keresés cím és leírás alapján | A |
| F-17 | Rendezés (legújabb, legjobbra értékelt, elkészítési idő) | A |
| F-18 | Szűrés nehézség és elkészítési idő szerint | E |

### 3.3 Közösségi funkciók
| Azonosító | Követelmény | Típus |
|---|---|---|
| F-20 | Recept mentése a kedvencek közé, és onnan eltávolítása | A |
| F-21 | Recept értékelése 1–5 csillaggal (felhasználónként és receptenként egyszer, módosítható) | A |
| F-22 | Átlagos értékelés és értékelések számának megjelenítése | A |
| F-23 | Hozzászólás írása receptekhez | A |
| F-24 | Saját hozzászólás törlése | A |

### 3.4 Extra funkciók
| Azonosító | Követelmény | Típus |
|---|---|---|
| F-30 | Alapanyagkereső: több alapanyag megadása, a rendszer a legjobban illeszkedő recepteket mutatja | E |
| F-31 | Adagkalkulátor: a hozzávalók mennyiségének átszámítása más adagszámra | E |
| F-32 | Bevásárlólista készítése a recept hozzávalóiból, tételek kipipálása, törlése | E |

### 3.5 Adminisztráció
| Azonosító | Követelmény | Típus |
|---|---|---|
| F-40 | Bármely recept törlése (moderáció) | A |
| F-41 | Bármely hozzászólás törlése (moderáció) | A |
| F-42 | Kategóriák létrehozása, átnevezése, törlése | A |
| F-43 | Felhasználók listázása, letiltása | E |

## 4. Nem funkcionális követelmények

| Azonosító | Követelmény |
|---|---|
| NF-01 | **Reszponzivitás:** a felület 360 px széles telefontól 1920 px-es monitorig jól használható. A vizsgán az asztali és a mobil kliens külön 10–10 pontot ér. |
| NF-02 | **Teljesítmény:** a listázó végpontok lapozást használnak, átlagos válaszidő helyi gépen 300 ms alatt. |
| NF-03 | **Biztonság:** lásd 8. fejezet. |
| NF-04 | **Tiszta kód:** rétegekre bontott backend, beszédes nevek, egységes stílus, nincs duplikált kód. |
| NF-05 | **Hozzáférhetőség:** szemantikus HTML, minden űrlapmezőhöz címke, billentyűzettel is használható, megfelelő kontraszt. |
| NF-06 | **Hordozhatóság:** a rendszer Windowson és Linuxon is elindul a README lépései alapján. |
| NF-07 | **Karbantarthatóság:** a beállítások környezeti változókból jönnek (`.env`), nincs beégetett jelszó. |
| NF-08 | **Nyelv:** a felület és a dokumentáció magyar, a vizsgára angol nyelvű összefoglaló is készül. |

## 5. Felhasználói történetek

1. Vendégként szeretnék recepteket böngészni regisztráció nélkül, hogy kipróbálhassam az oldalt.
2. Vendégként szeretnék kategória és kulcsszó alapján keresni, hogy gyorsan megtaláljam, amit főznék.
3. Vendégként szeretnék regisztrálni, hogy saját receptjeim lehessenek.
4. Felhasználóként szeretnék receptet feltölteni hozzávalókkal és lépésekkel, hogy megoszthassam másokkal.
5. Felhasználóként szeretném szerkeszteni vagy törölni a saját receptemet, de másét nem.
6. Felhasználóként szeretnék recepteket a kedvenceim közé menteni, hogy később könnyen megtaláljam őket.
7. Felhasználóként szeretnék egy receptet értékelni és hozzászólni, hogy visszajelzést adjak.
8. Felhasználóként szeretném megadni, milyen alapanyagaim vannak otthon, és látni, mit főzhetek belőlük.
9. Felhasználóként szeretném a receptet 2 helyett 6 főre átszámolni.
10. Felhasználóként szeretnék a hozzávalókból bevásárlólistát készíteni, és a boltban kipipálni a tételeket a telefonomon.
11. Adminisztrátorként szeretném a nem megfelelő recepteket és hozzászólásokat törölni.
12. Adminisztrátorként szeretném a kategóriákat kezelni.

## 6. Főbb oldalak (frontend)

| Oldal | Fájl (tervezett) | Ki látja |
|---|---|---|
| Főoldal (kiemelt és legújabb receptek, keresősáv) | `index.html` | mindenki |
| Receptek böngészése (szűrők, lapozás) | `recipes.html` | mindenki |
| Recept részletei (hozzávalók, adagkalkulátor, értékelés, kommentek) | `recipe.html?id=` | mindenki (interakció bejelentkezve) |
| Alapanyagkereső | `ingredient-search.html` | mindenki |
| Bejelentkezés | `login.html` | vendég |
| Regisztráció | `register.html` | vendég |
| Saját profil és saját receptek | `profile.html` | felhasználó |
| Nyilvános profil | `user.html?id=` | mindenki |
| Kedvencek | `favorites.html` | felhasználó |
| Recept feltöltése és szerkesztése | `recipe-edit.html` | felhasználó |
| Bevásárlólista | `shopping-list.html` | felhasználó |
| Admin felület (kategóriák, moderáció, felhasználók) | `admin.html` | admin |

## 7. API modulok (REST, JSON)

Minden végpont az `/api` előtag alatt érhető el. Válaszformátum:
`{ "success": true, "data": ... }` vagy `{ "success": false, "error": { "code": "...", "message": "..." } }`.

| Modul | Végpontok (tervezett) | Szakasz |
|---|---|---|
| Health | `GET /api/health` | 1 |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | 4 |
| Users | `GET /api/users/:id`, `PUT /api/users/me`, `GET /api/users/:id/recipes` | 4, 6 |
| Recipes | `GET /api/recipes` (lapozás, keresés, szűrés, rendezés), `GET /api/recipes/:id`, `POST /api/recipes`, `PUT /api/recipes/:id`, `DELETE /api/recipes/:id` | 3 |
| Categories | `GET /api/categories`, `POST/PUT/DELETE /api/categories/:id` (admin) | 3 |
| Ingredients | `GET /api/ingredients?q=`, `GET /api/recipes/by-ingredients?ids=` | 3, 7 |
| Favorites | `GET /api/favorites`, `POST /api/favorites/:recipeId`, `DELETE /api/favorites/:recipeId` | 6 |
| Ratings | `PUT /api/recipes/:id/rating`, `DELETE /api/recipes/:id/rating` | 6 |
| Comments | `GET /api/recipes/:id/comments`, `POST /api/recipes/:id/comments`, `DELETE /api/comments/:id` | 6 |
| Shopping list | `GET /api/shopping-list`, `POST /api/shopping-list/from-recipe`, `POST /api/shopping-list/items`, `PATCH`/`DELETE /api/shopping-list/items/:id` | 7 |
| Admin | `GET /api/admin/users`, `PATCH /api/admin/users/:id` | 6 |

HTTP státuszkódok: 200 OK, 201 Created, 204 No Content, 400 hibás bemenet, 401 nincs bejelentkezve,
403 nincs jogosultság, 404 nem található, 409 ütközés (pl. foglalt e-mail), 429 túl sok kérés, 500 szerverhiba.

## 8. Biztonsági követelmények

| Azonosító | Követelmény |
|---|---|
| B-01 | Jelszavak tárolása kizárólag bcrypt hash-ként (cost ≥ 10). |
| B-02 | Hitelesítés HttpOnly, SameSite cookie-ban tárolt munkamenettel/tokennel; éles környezetben `Secure`. |
| B-03 | CSRF-védelem a cookie-alapú hitelesítés miatt. |
| B-04 | Minden jogosultság ellenőrzése a szerveren: más receptjét/profilját nem lehet módosítani (403). |
| B-05 | Minden SQL lekérdezés paraméterezett (SQL injection ellen). |
| B-06 | Minden bemenet szerveroldali validálása (express-validator). |
| B-07 | XSS elleni védelem: a frontend felhasználói adatot `textContent`-tel ír ki, nem `innerHTML`-lel. |
| B-08 | Bejelentkezési próbálkozások korlátozása (rate limit). |
| B-09 | Biztonsági HTTP fejlécek (helmet). |
| B-10 | Titkok (adatbázis-jelszó, kulcsok) csak `.env`-ben, ami nem kerül fel a GitHubra. |
| B-11 | Hibaüzenetek nem fednek fel belső részleteket (stack trace csak fejlesztői módban a naplóban). |

## 9. Tesztelési követelmények

- **Automatizált API-tesztek** Jest + Supertest eszközökkel, minden modulra: sikeres eset, hibás bemenet, jogosultság nélküli hozzáférés.
- **Egységtesztek** a tiszta logikára (pl. adagkalkulátor, validátorok).
- **Biztonsági tesztek:** SQL injection kísérlet, XSS payload, más felhasználó adatainak módosítása.
- **Manuális tesztek** a frontendre: teszteset-táblázat asztali és mobil nézetben (Chrome DevTools + valódi telefon).
- **Tesztadatbázis:** a tesztek külön adatbázison futnak, nem a fejlesztői adatokon.
- **Dokumentálás:** tesztterv, tesztesetek, valódi futtatási eredmények (képernyőkép vagy kimenet), hibajegyzék.
  Csak ténylegesen lefuttatott tesztek eredménye kerülhet a dokumentációba.

## 10. Fejlesztési terv

| Szakasz | Hét | Feladat | Eredmény |
|---|---|---|---|
| 0 | 1. | Követelmények | ez a dokumentum, `CLAUDE.md` |
| 1 | 2. | Környezet és struktúra | elindítható Express szerver, `/api/health`, hibakezelés, README |
| 2 | 3–4. | MySQL adatbázis | `schema.sql`, `seed.sql`, adatbázis-diagram, magyarázat |
| 3 | 5–7. | Backend és REST API | recept- és kategória-CRUD, lapozás, keresés, szűrés |
| 4 | 8. | Felhasználói rendszer | regisztráció, login, szerepkörök, biztonsági tesztek |
| 5 | 9–11. | Frontend | minden oldal, reszponzív design, valódi API-hívásokkal |
| 6 | 12–13. | Közösségi funkciók | kedvencek, értékelés, kommentek, profilok, admin moderáció |
| 7 | 14. | Extra funkciók | alapanyagkereső, adagkalkulátor, bevásárlólista |
| 8 | 15–16. | Tesztelés és biztonság | teljes tesztcsomag, tesztdokumentáció, hibajegyzék |
| 9 | 17–19. | Dokumentáció és vizsga | teljes dokumentáció, angol összefoglaló, prezentáció |

Minden szakasz végén: tesztek futtatása, magyar nyelvű magyarázó fájl a `docs/` mappában,
pull request a GitHubon, közös átnézés a csapattal.

## 11. Vizsgakövetelmények és ellenőrzőlista

Forrás: *Szoftverfejlesztő és -tesztelő* képzési és kimeneti követelmény (2023.11.21. v3), 8.4 pont.

### 11.1 Elvárások a szoftverrel szemben
- [x] Életszerű, valódi problémára ad megoldást (1. fejezet).
- [x] Adattárolási és -kezelési funkciókat valósít meg (MySQL, 2. szakasz).
- [x] RESTful szerver- és kliensoldali komponenst is tartalmaz (Express API + vanilla JS kliens).
- [x] A kliens asztali és mobil eszközön is használható (reszponzív webes kliens, NF-01).
- [x] A forráskód a tiszta kód elveit követi (NF-04, `CLAUDE.md`).
- [x] Van dokumentáció a szoftver céljáról, komponenseiről, műszaki feltételeiről és használatáról.

### 11.2 Beadandó anyag (GitHubon, legalább 14 nappal a vizsga előtt)
- [x] Forráskód
- [x] Adatbázismodell-diagram
- [x] Adatbázis export (dump)
- [x] Dokumentáció
- [x] Tesztkód és a teszteredmények dokumentációja
- [x] (Csak natív asztali alkalmazás esetén: telepítőkészlet – nálunk nem szükséges)

### 11.3 Értékelés (vizsgaremek rész, 55 pont) és ami a ReceptTárban fedezi
| Szempont | Pont | Mivel teljesítjük |
|---|---|---|
| Átfogó értékelés (életszerűség, komplexitás, UX) | 5 | valódi probléma, extra funkciók, igényes design |
| Adatbázis-tervezés és megvalósítás | 5 | 11 táblás normalizált modell, kapcsolatok, indexek |
| Backend | 10 | rétegzett Express REST API, hitelesítés, validáció |
| Asztali frontend | 10 | teljes webes felület |
| Mobil kliens | 10 | mobilra optimalizált reszponzív nézet (a követelmény szerint webes kliens is elfogadott, ha natívhoz hasonló élményt ad) |
| Kód minősége | 3 | rétegek, egységes stílus, `CLAUDE.md` szabályai |
| Dokumentáció | 2 | 9. szakasz |
| Tesztelés bemutatása | 3 | Jest + Supertest, tesztjegyzőkönyv |
| Előadás, angol kommunikáció | 3 | 3–5 perces angol összefoglaló, gyakorló kérdések |
| Csapatmunka | 4 | GitHub branchek, PR-ok, munkamegosztás dokumentálása |

### 11.4 Bemutatón elvárt
- [ ] Mindhárom csapattag bemutatja a saját részét magyarul és angolul.
- [ ] A szoftver célja, műszaki megvalósítása, működése, forráskódja.
- [ ] Munkamegosztás, szerepek, projektszervezési eszközök (GitHub, issue-k, PR-ok).
- [ ] Angol nyelvű válasz 2–3 végfelhasználói kérdésre.

### 11.5 Megjegyzések
- A mobil kliens a pontozásban külön 10 pontot ér, ezért a mobilnézetet nem utólagos „összenyomásként”,
  hanem saját tervként kezeljük (alsó navigáció, nagy gombok, bevásárlólista egy kézzel).
- Opcionális bővítés: az adminisztrációs felület natív asztali alkalmazásként (C# vagy Java) is elkészülhet,
  ami a követelmény szerint megengedett. Ezt csak akkor érdemes megcsinálni, ha az alapfunkciók készen vannak.
