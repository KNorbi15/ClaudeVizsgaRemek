// A bejelentkezett felhasználó beállítása a req.user mezőbe.
// A 4. szakaszban ez olvassa majd ki a munkamenetet (cookie) és tölti be a felhasználót.
// Addig minden kérés vendégként (req.user = null) fut, így a védett végpontok 401-et adnak.
function currentUser(req, res, next) {
  req.user = null;
  next();
}

module.exports = currentUser;
