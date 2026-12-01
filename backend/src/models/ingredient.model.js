const { pool } = require('../config/db');
const { escapeLike } = require('../utils/sql');

// Alapanyagok keresése név szerint (pl. az űrlap automatikus kiegészítéséhez).
// Előre azok jönnek, amelyek a keresőszóval kezdődnek.
async function search(q, limit) {
  if (!q) {
    const [rows] = await pool.query('SELECT id, name FROM ingredients ORDER BY name LIMIT ?', [limit]);
    return rows;
  }
  const escaped = escapeLike(q);
  const [rows] = await pool.query(
    `SELECT id, name FROM ingredients
     WHERE name LIKE ?
     ORDER BY name LIKE ? DESC, name
     LIMIT ?`,
    [`%${escaped}%`, `${escaped}%`, limit]
  );
  return rows;
}

async function findByName(name) {
  const [rows] = await pool.query('SELECT id, name FROM ingredients WHERE name = ?', [name]);
  return rows[0] || null;
}

// INSERT IGNORE: ha közben valaki ugyanezt a nevet vette fel (UNIQUE kulcs), nem dob hibát.
async function insert(name) {
  const [result] = await pool.query('INSERT IGNORE INTO ingredients (name) VALUES (?)', [name]);
  return result.insertId || (await findByName(name)).id;
}

module.exports = { search, findByName, insert };
