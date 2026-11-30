const { pool } = require('../config/db');

// Nyilvános és saját adatok. A jelszó hash-e soha nem kerül ki az API-n.
function toUser(row) {
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    displayName: row.display_name,
    bio: row.bio,
    avatarUrl: row.avatar_url,
    role: row.role,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at,
  };
}

const USER_COLUMNS = 'id, username, email, display_name, bio, avatar_url, role, is_active, created_at';

async function findById(id) {
  const [rows] = await pool.query(`SELECT ${USER_COLUMNS} FROM users WHERE id = ?`, [id]);
  return rows.length > 0 ? toUser(rows[0]) : null;
}

// Csak a bejelentkezéshez: a hash-t is visszaadja.
async function findCredentialsByEmail(email) {
  const [rows] = await pool.query(`SELECT ${USER_COLUMNS}, password_hash FROM users WHERE email = ?`, [email]);
  return rows.length > 0 ? { user: toUser(rows[0]), passwordHash: rows[0].password_hash } : null;
}

async function findPasswordHash(id) {
  const [rows] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [id]);
  return rows.length > 0 ? rows[0].password_hash : null;
}

async function findPublicProfile(id) {
  const [rows] = await pool.query(
    `SELECT u.id, u.username, u.display_name, u.bio, u.avatar_url, u.created_at,
            (SELECT COUNT(*) FROM recipes r WHERE r.user_id = u.id) AS recipe_count
     FROM users u
     WHERE u.id = ? AND u.is_active = TRUE`,
    [id]
  );
  if (rows.length === 0) {
    return null;
  }
  const row = rows[0];
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    bio: row.bio,
    avatarUrl: row.avatar_url,
    createdAt: row.created_at,
    recipeCount: row.recipe_count,
  };
}

async function insert({ username, email, passwordHash, displayName }) {
  const [result] = await pool.query(
    'INSERT INTO users (username, email, password_hash, display_name) VALUES (?, ?, ?, ?)',
    [username, email, passwordHash, displayName ?? null]
  );
  return result.insertId;
}

async function updateProfile(id, { displayName, bio, avatarUrl }) {
  await pool.query(
    'UPDATE users SET display_name = ?, bio = ?, avatar_url = ? WHERE id = ?',
    [displayName ?? null, bio ?? null, avatarUrl ?? null, id]
  );
}

async function updatePasswordHash(id, passwordHash) {
  await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, id]);
}

// Admin felülethez: felhasználók listája statisztikával.
async function findAllForAdmin() {
  const [rows] = await pool.query(
    `SELECT ${USER_COLUMNS},
            (SELECT COUNT(*) FROM recipes r WHERE r.user_id = users.id) AS recipe_count
     FROM users
     ORDER BY created_at DESC, id DESC`
  );
  return rows.map((row) => ({ ...toUser(row), recipeCount: row.recipe_count }));
}

async function setActive(id, isActive) {
  const [result] = await pool.query('UPDATE users SET is_active = ? WHERE id = ?', [isActive, id]);
  return result.affectedRows > 0;
}

module.exports = {
  findById,
  findCredentialsByEmail,
  findPasswordHash,
  findPublicProfile,
  insert,
  updateProfile,
  updatePasswordHash,
  findAllForAdmin,
  setActive,
};
