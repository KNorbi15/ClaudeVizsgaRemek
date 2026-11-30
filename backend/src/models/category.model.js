const { pool } = require('../config/db');

function toCategory(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    recipeCount: row.recipe_count,
  };
}

const SELECT_CATEGORY = `
  SELECT c.id, c.name, c.slug, c.description,
         (SELECT COUNT(*) FROM recipes r WHERE r.category_id = c.id) AS recipe_count
  FROM categories c`;

async function findAll() {
  const [rows] = await pool.query(`${SELECT_CATEGORY} ORDER BY c.name`);
  return rows.map(toCategory);
}

async function findById(id) {
  const [rows] = await pool.query(`${SELECT_CATEGORY} WHERE c.id = ?`, [id]);
  return rows.length > 0 ? toCategory(rows[0]) : null;
}

async function exists(id) {
  const [rows] = await pool.query('SELECT 1 FROM categories WHERE id = ?', [id]);
  return rows.length > 0;
}

async function insert({ name, slug, description }) {
  const [result] = await pool.query(
    'INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)',
    [name, slug, description ?? null]
  );
  return result.insertId;
}

async function update(id, { name, slug, description }) {
  const [result] = await pool.query(
    'UPDATE categories SET name = ?, slug = ?, description = ? WHERE id = ?',
    [name, slug, description ?? null, id]
  );
  return result.affectedRows > 0;
}

async function remove(id) {
  const [result] = await pool.query('DELETE FROM categories WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = { findAll, findById, exists, insert, update, remove };
