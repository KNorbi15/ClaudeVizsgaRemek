// Minden API kérés elején lefut: ha a böngésző érvényes munkamenet-cookie-t küldött,
// a bejelentkezett felhasználót a req.user mezőbe tölti. Különben req.user = null (vendég).
// Lejárt munkamenet vagy letiltott felhasználó esetén is vendégnek számít.
const config = require('../config');
const { pool } = require('../db');
const { tokenHash } = require('../segedek');

async function betoltFelhasznalo(req, res, next) {
  req.user = null;
  const token = req.cookies[config.auth.sessionCookie];
  if (token) {
    const [sorok] = await pool.query(
      `SELECT u.id, u.username, u.email, u.display_name, u.role
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > NOW() AND u.is_active = TRUE`,
      [tokenHash(token)]
    );
    if (sorok.length > 0) {
      const sor = sorok[0];
      req.user = { id: sor.id, username: sor.username, email: sor.email, displayName: sor.display_name, role: sor.role };
    }
  }
  next();
}

module.exports = betoltFelhasznalo;
