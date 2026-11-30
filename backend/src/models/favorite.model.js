const { pool } = require('../config/db');

async function exists(userId, recipeId) {
  const [rows] = await pool.query('SELECT 1 FROM favorites WHERE user_id = ? AND recipe_id = ?', [userId, recipeId]);
  return rows.length > 0;
}

// INSERT IGNORE: ha már a kedvencek között van, nem dob hibát, csak 0 sort szúr be.
async function add(userId, recipeId) {
  const [result] = await pool.query('INSERT IGNORE INTO favorites (user_id, recipe_id) VALUES (?, ?)', [userId, recipeId]);
  return result.affectedRows > 0;
}

async function remove(userId, recipeId) {
  const [result] = await pool.query('DELETE FROM favorites WHERE user_id = ? AND recipe_id = ?', [userId, recipeId]);
  return result.affectedRows > 0;
}

module.exports = { exists, add, remove };
