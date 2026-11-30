// Teszt-segéd a bejelentkezés szimulálására, hogy a recept- és kategóriatesztekben
// ne kelljen minden tesztnél valódi bejelentkezést végezni (azt az auth tesztek ellenőrzik).
// A tesztfájl elején kell meghívni:
//
//   jest.mock('../../src/middleware/currentUser', () => require('../helpers/auth').mockCurrentUser);
//
// Ezután a kérésnél az X-Test-User fejlécben megadott felhasználóként fut a kérés:
//   request(app).post('/api/recipes').set(asUser(USERS.anna))
//
// Ez CSAK a tesztekben létezik, az éles kódban nincs ilyen fejléc-figyelés.
const USERS = {
  admin: { id: 1, username: 'admin', role: 'admin' },
  anna: { id: 2, username: 'kovacsanna', role: 'user' },
  peter: { id: 3, username: 'szabopeter', role: 'user' },
  eszter: { id: 4, username: 'nagyeszter', role: 'user' },
};

function mockCurrentUser(req, res, next) {
  const header = req.get('X-Test-User');
  req.user = header ? JSON.parse(header) : null;
  next();
}

// Adatmódosító kérésekhez CSRF token is kell: ugyanazt az értéket küldjük
// cookie-ban és fejlécben, ahogy a valódi frontend is teszi.
const TEST_CSRF = 'teszt-csrf-token';
const csrfHeaders = () => ({ Cookie: `rh_csrf=${TEST_CSRF}`, 'X-CSRF-Token': TEST_CSRF });

function asUser(user) {
  return { ...csrfHeaders(), 'X-Test-User': JSON.stringify(user) };
}

// Vendég (nem bejelentkezett) kérés, érvényes CSRF tokennel.
function asGuest() {
  return csrfHeaders();
}

module.exports = { USERS, mockCurrentUser, asUser, asGuest, csrfHeaders };
