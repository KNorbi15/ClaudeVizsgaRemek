// Minden kérés elején lefut: ha a böngésző érvényes munkamenet-cookie-t küldött,
// betölti a bejelentkezett felhasználót a req.user mezőbe. Különben req.user = null (vendég).
// Letiltott felhasználó vagy lejárt munkamenet esetén is vendégnek számít.
const config = require('../config');
const authService = require('../services/auth.service');

async function currentUser(req, res, next) {
  req.sessionToken = req.cookies?.[config.auth.sessionCookie] || null;
  req.user = await authService.getUserBySessionToken(req.sessionToken);
  next();
}

module.exports = currentUser;
