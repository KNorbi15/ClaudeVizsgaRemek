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

module.exports = { search };
