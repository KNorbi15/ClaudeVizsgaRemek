// Teszt-segéd a bejelentkezés szimulálására, amíg a 4. szakaszban el nem készül
// a valódi hitelesítés. A tesztfájl elején kell meghívni:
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

function asUser(user) {
  return { 'X-Test-User': JSON.stringify(user) };
}

module.exports = { USERS, mockCurrentUser, asUser };
