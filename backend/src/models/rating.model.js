const { pool } = require('../config/db');

async function findScore(userId, recipeId) {
  const [rows] = await pool.query('SELECT score FROM ratings WHERE user_id = ? AND recipe_id = ?', [userId, recipeId]);
  return rows.length > 0 ? rows[0].score : null;
}

// "Upsert": ha még nem értékelte, beszúrja; ha már igen, módosítja.
// Az összetett elsődleges kulcs (user_id, recipe_id) miatt egy felhasználónak egy értékelése lehet.
async function upsert(userId, recipeId, score) {
  await pool.query(
    `INSERT INTO ratings (user_id, recipe_id, score) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE score = VALUES(score)`,
    [userId, recipeId, score]
  );
}

async function remove(userId, recipeId) {
  const [result] = await pool.query('DELETE FROM ratings WHERE user_id = ? AND recipe_id = ?', [userId, recipeId]);
  return result.affectedRows > 0;
}

async function summary(recipeId) {
  const [[row]] = await pool.query(
    'SELECT ROUND(AVG(score), 1) AS average, COUNT(*) AS count FROM ratings WHERE recipe_id = ?',
    [recipeId]
  );
  return { average: row.average, count: row.count };
}

module.exports = { findScore, upsert, remove, summary };
