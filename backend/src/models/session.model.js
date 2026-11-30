const { pool } = require('../config/db');

async function insert(tokenHash, userId, expiresAt) {
  await pool.query('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)', [
    tokenHash,
    userId,
    expiresAt,
  ]);
}

// Érvényes munkamenethez tartozó aktív felhasználó.
async function findUserByTokenHash(tokenHash) {
  const [rows] = await pool.query(
    `SELECT u.id, u.username, u.email, u.display_name, u.role
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > NOW() AND u.is_active = TRUE`,
    [tokenHash]
  );
  if (rows.length === 0) {
    return null;
  }
  const row = rows[0];
  return { id: row.id, username: row.username, email: row.email, displayName: row.display_name, role: row.role };
}

async function remove(tokenHash) {
  await pool.query('DELETE FROM sessions WHERE token_hash = ?', [tokenHash]);
}

// Egy felhasználó összes munkamenete, kivéve (opcionálisan) az aktuálisat.
async function removeAllForUser(userId, exceptTokenHash = null) {
  await pool.query('DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?', [userId, exceptTokenHash ?? '']);
}

async function removeExpired() {
  await pool.query('DELETE FROM sessions WHERE expires_at <= NOW()');
}

module.exports = { insert, findUserByTokenHash, remove, removeAllForUser, removeExpired };
