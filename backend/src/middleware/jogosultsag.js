// Jogosultság-ellenőrző middleware-ek. Az útvonalban a kezelő elé tesszük őket, pl.:
//   router.post('/', csakBejelentkezve, receptValidation, async (req, res) => { ... })
const { hiba } = require('../segedek');

// Csak bejelentkezett felhasználó érheti el.
function csakBejelentkezve(req, res, next) {
  if (!req.user) {
    return hiba(res, 401, 'UNAUTHENTICATED', 'A művelethez be kell jelentkezni.');
  }
  next();
}

// Csak admin érheti el.
function csakAdmin(req, res, next) {
  if (!req.user) {
    return hiba(res, 401, 'UNAUTHENTICATED', 'A művelethez be kell jelentkezni.');
  }
  if (req.user.role !== 'admin') {
    return hiba(res, 403, 'FORBIDDEN', 'Nincs jogosultságod ehhez a művelethez.');
  }
  next();
}

// Receptet és hozzászólást a szerzője vagy az admin módosíthat / törölhet.
function modosithatja(user, szerzoId) {
  return user.role === 'admin' || user.id === szerzoId;
}

module.exports = { csakBejelentkezve, csakAdmin, modosithatja };
