const { pool } = require('../config/db');

function toComment(row) {
  return {
    id: row.id,
    recipeId: row.recipe_id,
    body: row.body,
    createdAt: row.created_at,
    author: { id: row.user_id, username: row.username, displayName: row.display_name },
  };
}

const SELECT_COMMENT = `
  SELECT c.id, c.recipe_id, c.user_id, c.body, c.created_at, u.username, u.display_name
  FROM comments c
  JOIN users u ON u.id = c.user_id`;

async function findByRecipe(recipeId, limit, offset) {
  const [rows] = await pool.query(
    `${SELECT_COMMENT} WHERE c.recipe_id = ? ORDER BY c.created_at DESC, c.id DESC LIMIT ? OFFSET ?`,
    [recipeId, limit, offset]
  );
  const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM comments WHERE recipe_id = ?', [recipeId]);
  return { items: rows.map(toComment), total };
}

async function findById(id) {
  const [rows] = await pool.query(`${SELECT_COMMENT} WHERE c.id = ?`, [id]);
  return rows.length > 0 ? toComment(rows[0]) : null;
}

async function insert(recipeId, userId, body) {
  const [result] = await pool.query('INSERT INTO comments (recipe_id, user_id, body) VALUES (?, ?, ?)', [
    recipeId,
    userId,
    body,
  ]);
  return result.insertId;
}

async function remove(id) {
  await pool.query('DELETE FROM comments WHERE id = ?', [id]);
}

module.exports = { findByRecipe, findById, insert, remove };
