const { pool } = require('../config/db');

function toItem(row) {
  return {
    id: row.id,
    ingredientId: row.ingredient_id,
    name: row.name,
    quantity: row.quantity,
    unit: row.unit,
    isChecked: Boolean(row.is_checked),
  };
}

async function findAllByUser(userId) {
  const [rows] = await pool.query(
    `SELECT l.id, l.name, l.created_at,
            COUNT(i.id) AS item_count,
            COALESCE(SUM(i.is_checked), 0) AS checked_count
     FROM shopping_lists l
     LEFT JOIN shopping_list_items i ON i.shopping_list_id = l.id
     WHERE l.user_id = ?
     GROUP BY l.id, l.name, l.created_at
     ORDER BY l.created_at DESC, l.id DESC`,
    [userId]
  );
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
    itemCount: row.item_count,
    checkedCount: Number(row.checked_count),
  }));
}

// Csak a saját listáját kaphatja meg a felhasználó (user_id feltétel a lekérdezésben).
async function findOwned(listId, userId) {
  const [rows] = await pool.query('SELECT id, name, created_at FROM shopping_lists WHERE id = ? AND user_id = ?', [
    listId,
    userId,
  ]);
  if (rows.length === 0) {
    return null;
  }
  const [items] = await pool.query(
    `SELECT id, ingredient_id, name, quantity, unit, is_checked
     FROM shopping_list_items
     WHERE shopping_list_id = ?
     ORDER BY is_checked ASC, sort_order ASC, id ASC`,
    [listId]
  );
  return { id: rows[0].id, name: rows[0].name, createdAt: rows[0].created_at, items: items.map(toItem) };
}

async function insertList(conn, userId, name) {
  const [result] = await conn.query('INSERT INTO shopping_lists (user_id, name) VALUES (?, ?)', [userId, name]);
  return result.insertId;
}

async function renameList(listId, name) {
  await pool.query('UPDATE shopping_lists SET name = ? WHERE id = ?', [name, listId]);
}

async function removeList(listId) {
  await pool.query('DELETE FROM shopping_lists WHERE id = ?', [listId]);
}

async function nextSortOrder(conn, listId) {
  const [[{ next }]] = await conn.query(
    'SELECT COALESCE(MAX(sort_order), 0) + 1 AS next FROM shopping_list_items WHERE shopping_list_id = ?',
    [listId]
  );
  return next;
}

async function insertItem(conn, listId, { ingredientId = null, name, quantity = null, unit = null }) {
  const sortOrder = await nextSortOrder(conn, listId);
  const [result] = await conn.query(
    `INSERT INTO shopping_list_items (shopping_list_id, ingredient_id, name, quantity, unit, sort_order)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [listId, ingredientId, name, quantity, unit, sortOrder]
  );
  return result.insertId;
}

// Ugyanaz az alapanyag ugyanazzal a mértékegységgel, még nem kipipálva → ehhez adunk hozzá.
async function findMergeableItem(conn, listId, ingredientId, unit) {
  const [rows] = await conn.query(
    `SELECT id, quantity FROM shopping_list_items
     WHERE shopping_list_id = ? AND ingredient_id = ? AND unit <=> ? AND is_checked = FALSE
     LIMIT 1`,
    [listId, ingredientId, unit]
  );
  return rows[0] || null;
}

async function setItemQuantity(conn, itemId, quantity) {
  await conn.query('UPDATE shopping_list_items SET quantity = ? WHERE id = ?', [quantity, itemId]);
}

async function updateItem(listId, itemId, fields) {
  const columns = { isChecked: 'is_checked', name: 'name', quantity: 'quantity', unit: 'unit' };
  const sets = [];
  const params = [];
  for (const [key, column] of Object.entries(columns)) {
    if (fields[key] !== undefined) {
      sets.push(`${column} = ?`);
      params.push(fields[key]);
    }
  }
  if (sets.length === 0) {
    return true;
  }
  const [result] = await pool.query(
    `UPDATE shopping_list_items SET ${sets.join(', ')} WHERE id = ? AND shopping_list_id = ?`,
    [...params, itemId, listId]
  );
  return result.affectedRows > 0;
}

async function removeItem(listId, itemId) {
  const [result] = await pool.query('DELETE FROM shopping_list_items WHERE id = ? AND shopping_list_id = ?', [itemId, listId]);
  return result.affectedRows > 0;
}

async function removeCheckedItems(listId) {
  const [result] = await pool.query('DELETE FROM shopping_list_items WHERE shopping_list_id = ? AND is_checked = TRUE', [listId]);
  return result.affectedRows;
}

module.exports = {
  findAllByUser,
  findOwned,
  insertList,
  renameList,
  removeList,
  insertItem,
  findMergeableItem,
  setItemQuantity,
  updateItem,
  removeItem,
  removeCheckedItems,
};
