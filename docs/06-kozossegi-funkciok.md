# 6. szakasz – Közösségi funkciók és adminisztráció (magyarázat a csapatnak)

Ebben a szakaszban a ReceptTár „közösségi” lett: a receptek kedvencnek jelölhetők,
értékelhetők és hozzászólhatók, a felhasználóknak nyilvános profiljuk van,
az admin pedig moderálni tud.

## Mit tud az oldal?

| Funkció | Ki használhatja? | Hol a felületen? |
|---|---|---|
| Kedvencnek jelölés / eltávolítás | bejelentkezett | recept oldalon a szív gomb, „Kedvencek” oldal |
| Értékelés 1–5 csillaggal, módosítás, visszavonás | bejelentkezett, **nem a saját receptjére** | recept oldal |
| Hozzászólás írása | bejelentkezett | recept oldal alja |
| Hozzászólás törlése | a hozzászólás szerzője **vagy admin** | kuka ikon a hozzászólás mellett |
| Nyilvános profil (bemutatkozás, receptjei) | mindenki | `user.html?id=` |
| Saját profil szerkesztése, jelszócsere | bejelentkezett | „Profilom” |
| Felhasználók letiltása / engedélyezése | admin | „Adminisztráció” |
| Kategóriák létrehozása, átnevezése, törlése | admin | „Adminisztráció” |

## API végpontok

| Metódus | Útvonal | Jogosultság | Leírás |
|---|---|---|---|
| GET | `/api/favorites?page=` | bejelentkezett | saját kedvencek, lapozva |
| POST | `/api/favorites/:recipeId` | bejelentkezett | hozzáadás (201 = új, 200 = már benne volt) |
| DELETE | `/api/favorites/:recipeId` | bejelentkezett | eltávolítás (404, ha nem volt benne) |
| PUT | `/api/recipes/:id/rating` | bejelentkezett | `{ "score": 1–5 }`, új vagy módosított értékelés |
| DELETE | `/api/recipes/:id/rating` | bejelentkezett | saját értékelés visszavonása |
| GET | `/api/recipes/:id/comments` | mindenki | hozzászólások, lapozva |
| POST | `/api/recipes/:id/comments` | bejelentkezett | `{ "body": "…" }` (2–1000 karakter); receptenként egy hozzászólás, újabb küldés felülírja (201 új, 200 frissítés) |
| DELETE | `/api/comments/:id` | szerző vagy admin | hozzászólás törlése |
| GET | `/api/users/:id` | mindenki | nyilvános profil (e-mail nélkül!) |
| GET | `/api/admin/users` | admin | összes felhasználó |
| PATCH | `/api/admin/users/:id` | admin | `{ "isActive": false }` letiltás / `true` engedélyezés |

A `GET /api/recipes/:id` válasza bejelentkezett felhasználónak egy `viewer` részt is tartalmaz:
`{ "isFavorite": true, "myRating": 4 }`, így a recept oldal egyetlen kérésből tudja, hogy
a szív ki legyen-e töltve, és hány csillagot mutasson.

## Fontos szabályok (`routes/receptek.js`, `routes/kedvencek.js`, `routes/hozzaszolasok.js`, `routes/admin.js`)

- **Egy felhasználó egy receptet csak egyszer értékelhet.** Ezt az adatbázis is kikényszeríti
  (`reviews` tábla egyedi kulcsa: `user_id + recipe_id`). Újabb értékelés esetén
  `INSERT … ON DUPLICATE KEY UPDATE` frissíti a régit („upsert”).
- **Értékelés és hozzászólás egy sorban (`reviews`).** A `score` a csillag (NULL, ha csak hozzászólt), a `body` a szöveg
  (NULL, ha csak értékelt). Az értékelés visszavonása csak a `score`-t nullázza, a hozzászólás törlése csak a `body`-t;
  ha mindkettő NULL lett, a sort töröljük. A hozzászólás listájában a hozzászóló csillagai is látszanak.
- **A saját receptet nem lehet értékelni** → `403 OWN_RECIPE`. Így senki nem tudja felhúzni a saját átlagát.
- A pontszám 1–5: ezt a validátor (`isInt({min:1,max:5})`) **és** az adatbázis `CHECK` megszorítása is ellenőrzi.
- Az átlagot nem tároljuk külön, hanem lekérdezéskor számoljuk (`AVG(score)`), így sosem lehet elavult.
- **Hozzászólást a szerzője vagy admin törölhet** – másnak `403 FORBIDDEN`. Ez a moderáció.
- **Letiltott felhasználó** nem tud belépni (`403 ACCOUNT_DISABLED`), és a letiltás pillanatában
  **minden munkamenete törlődik**, tehát azonnal kijelentkezik. Az admin saját magát nem tilthatja le
  (`400 CANNOT_MODIFY_SELF`), így nem zárhatja ki magát véletlenül.
- A nyilvános profil **nem adja ki az e-mail címet** – az személyes adat.
- Receptet csak a szerzője vagy admin módosíthat / törölhet (ez a 3. szakaszból jön, itt is érvényes).

## Hogyan néz ki egy kérés? (példa: értékelés)

```
PUT /api/recipes/3/rating
Cookie: rh_session=…
Content-Type: application/json

{ "score": 5 }
```

1. `betoltFelhasznalo` – a süti alapján beállítja `req.user`-t.
2. `csakBejelentkezve` – ha nincs bejelentkezve: `401`.
3. `ertekelesValidation` – az `id` pozitív egész, a `score` 1–5? Ha nem: `400 VALIDATION_ERROR`.
4. `keresRecept` – létezik a recept? Ha nem: `404`, ha igen: `req.recept`.
5. A végpont ellenőrzi, hogy nem a sajátja-e (`403 OWN_RECIPE`), majd elmenti (`INSERT … ON DUPLICATE KEY UPDATE`).
6. Válasz: `200 { "success": true, "data": { "myRating": 5, "rating": { "average": 4.7, "count": 3 } } }`.

## Frontend

- `recipe.js`: szív gomb (kedvenc), kattintható csillagsor (értékelés), hozzászólás űrlap és lista.
  A szerző a saját receptjénél nem lát csillagsort, hanem „Szerkesztés” és „Törlés” gombot.
- `favorites.js`: a kedvencek kártyái, mindegyiken „Eltávolítás” gomb.
- `profile.js` / `user.js`: saját és nyilvános profil.
- `admin.js`: felhasználók táblázata (mobilon kártyaként), letiltás gomb; kategóriák listája szerkesztéssel.
- A hozzászólás szövege **szövegként** kerül az oldalra (`textContent`), így egy beírt HTML-kód nem fut le.

## Tesztek

A `tests/integration/social.api.test.js` **27** tesztet tartalmaz, például:
- kedvenc hozzáadása kétszer → első 201, második 200 (nem duplikál); eltávolítás 204, másodszor 404;
- értékelés, majd módosítás → egy felhasználónak egy értékelése marad; az átlag több értékelésből helyes;
- 0-s vagy 6-os pontszám → 400; saját recept értékelése → 403;
- más hozzászólását törölni → 403, a sajátot → 204, adminként bármelyiket;
- admin végpont sima felhasználóként → 403; letiltáskor a munkamenetek törlődnek;
- az admin saját magát nem tilthatja le.

Az `auth.api.test.js`-ben ellenőrizzük, hogy a nyilvános profilban nincs `email`, és hogy letiltott
felhasználó nem tud belépni.

Futtatás: `cd backend && npm run test:db` (a `recipehub_test` adatbázison).

## Lehetséges vizsgakérdések

1. Hogyan akadályozzátok meg, hogy valaki kétszer értékelje ugyanazt a receptet?
2. Mi a különbség a 401 és a 403 státuszkód között? Mondj példát mindkettőre az alkalmazásból!
3. Miért számoljátok az átlagot lekérdezéskor, és miért nem tároljátok?
4. Mi történik egy letiltott felhasználó munkameneteivel?
5. Miért nem jelenik meg az e-mail cím a nyilvános profilon?
6. *(angolul)* What can an administrator do in ReceptTár?
