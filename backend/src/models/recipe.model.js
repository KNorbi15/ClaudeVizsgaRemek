// A receptekhez tartozó SQL lekérdezések. Csak ez a réteg ír SQL-t.
// Minden érték ? paraméterként kerül a lekérdezésbe (SQL injection ellen).
const { pool } = require('../config/db');
const { escapeLike } = require('../utils/sql');

// A rendezési lehetőségek fix listája. A felhasználó csak a kulcsot adja meg,
// az SQL részletet mi választjuk ki, így ide nem kerülhet idegen SQL.
const ORDER_BY = {
  newest: 'r.created_at DESC, r.id DESC',
  oldest: 'r.created_at ASC, r.id ASC',
  rating: 'avg_rating IS NULL, avg_rating DESC, rating_count DESC, r.id DESC',
  time: '(r.prep_time_minutes + r.cook_time_minutes) ASC, r.id ASC',
  title: 'r.title ASC, r.id ASC',
};

// A lista- és részletnézet közös SELECT-je. A szerző és a kategória JOIN-nal jön,
// az értékelés és a kedvencek száma allekérdezéssel (így nem kell GROUP BY).
const SELECT_RECIPE = `
  SELECT
    r.id, r.title, r.description, r.instructions,
    r.prep_time_minutes, r.cook_time_minutes, r.servings, r.difficulty, r.image_url,
    r.created_at, r.updated_at,
    c.id AS category_id, c.name AS category_name, c.slug AS category_slug,
    u.id AS author_id, u.username AS author_username, u.display_name AS author_display_name,
    (SELECT ROUND(AVG(rt.score), 1) FROM ratings rt WHERE rt.recipe_id = r.id) AS avg_rating,
    (SELECT COUNT(*) FROM ratings rt WHERE rt.recipe_id = r.id) AS rating_count,
    (SELECT COUNT(*) FROM favorites f WHERE f.recipe_id = r.id) AS favorite_count
    /*EXTRA_COLUMNS*/
  FROM recipes r
  JOIN categories c ON c.id = r.category_id
  JOIN users u ON u.id = r.user_id`;

// Adatbázis sor → API objektum (camelCase mezőnevek, beágyazott szerző és kategória).
function toRecipe(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    steps: row.instructions.split('\n').filter((step) => step.trim() !== ''),
    prepTimeMinutes: row.prep_time_minutes,
    cookTimeMinutes: row.cook_time_minutes,
    totalTimeMinutes: row.prep_time_minutes + row.cook_time_minutes,
    servings: row.servings,
    difficulty: row.difficulty,
    imageUrl: row.image_url,
    category: { id: row.category_id, name: row.category_name, slug: row.category_slug },
    author: { id: row.author_id, username: row.author_username, displayName: row.author_display_name },
    rating: { average: row.avg_rating, count: row.rating_count },
    favoriteCount: row.favorite_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function buildFilters({ q, categoryId, difficulty, maxTime, authorId }) {
  const conditions = [];
  const params = [];

  if (q) {
    const pattern = `%${escapeLike(q)}%`;
    conditions.push('(r.title LIKE ? OR r.description LIKE ?)');
    params.push(pattern, pattern);
  }
  if (categoryId) {
    conditions.push('r.category_id = ?');
    params.push(categoryId);
  }
  if (difficulty) {
    conditions.push('r.difficulty = ?');
    params.push(difficulty);
  }
  if (maxTime) {
    conditions.push('(r.prep_time_minutes + r.cook_time_minutes) <= ?');
    params.push(maxTime);
  }
  if (authorId) {
    conditions.push('r.user_id = ?');
    params.push(authorId);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return { where, params };
}

async function findAll({ filters, sort, limit, offset }) {
  const { where, params } = buildFilters(filters);
  const orderBy = ORDER_BY[sort] || ORDER_BY.newest;

  const [rows] = await pool.query(
    `${SELECT_RECIPE} ${where} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM recipes r ${where}`, params);

  return { items: rows.map(toRecipe), total };
}

// Egy felhasználó kedvencei, a mentés sorrendjében (legutóbbi elöl).
async function findFavoritesOf(userId, limit, offset) {
  const [rows] = await pool.query(
    `${SELECT_RECIPE}
     JOIN favorites fav ON fav.recipe_id = r.id AND fav.user_id = ?
     ORDER BY fav.created_at DESC, r.id DESC
     LIMIT ? OFFSET ?`,
    [userId, limit, offset]
  );
  const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM favorites WHERE user_id = ?', [userId]);
  return { items: rows.map(toRecipe), total };
}

// Alapanyagkereső: azok a receptek, amelyekben a megadott alapanyagok közül legalább egy szerepel.
// Elöl azok, amelyekhez a legtöbb megvan, azon belül amelyekhez a legkevesebb hiányzik.
async function findByIngredients(ingredientIds, limit) {
  const [rows] = await pool.query(
    `${SELECT_RECIPE.replace('/*EXTRA_COLUMNS*/', ', m.matched_count, m.ingredient_count')}
     JOIN (
       SELECT ri.recipe_id,
              SUM(ri.ingredient_id IN (?)) AS matched_count,
              COUNT(*) AS ingredient_count
       FROM recipe_ingredients ri
       GROUP BY ri.recipe_id
       HAVING matched_count > 0
     ) m ON m.recipe_id = r.id
     ORDER BY m.matched_count DESC, (m.ingredient_count - m.matched_count) ASC, r.id DESC
     LIMIT ?`,
    [ingredientIds, limit]
  );
  if (rows.length === 0) {
    return [];
  }

  // A találatokhoz a hiányzó hozzávalók neve (egy lekérdezéssel az összesre).
  const recipeIds = rows.map((row) => row.id);
  const [missingRows] = await pool.query(
    `SELECT ri.recipe_id, i.name
     FROM recipe_ingredients ri
     JOIN ingredients i ON i.id = ri.ingredient_id
     WHERE ri.recipe_id IN (?) AND ri.ingredient_id NOT IN (?)
     ORDER BY ri.sort_order`,
    [recipeIds, ingredientIds]
  );

  return rows.map((row) => ({
    ...toRecipe(row),
    match: {
      matched: Number(row.matched_count),
      total: row.ingredient_count,
      missing: missingRows.filter((m) => m.recipe_id === row.id).map((m) => m.name),
    },
  }));
}

async function exists(id) {
  const [rows] = await pool.query('SELECT 1 FROM recipes WHERE id = ?', [id]);
  return rows.length > 0;
}

async function findById(id) {
  const [rows] = await pool.query(`${SELECT_RECIPE} WHERE r.id = ?`, [id]);
  return rows.length > 0 ? toRecipe(rows[0]) : null;
}

// Csak a jogosultság-ellenőrzéshez kell: ki a recept szerzője?
async function findOwnerId(id) {
  const [rows] = await pool.query('SELECT user_id FROM recipes WHERE id = ?', [id]);
  return rows.length > 0 ? rows[0].user_id : null;
}

async function findIngredients(recipeId) {
  const [rows] = await pool.query(
    `SELECT i.id, i.name, ri.quantity, ri.unit, ri.note
     FROM recipe_ingredients ri
     JOIN ingredients i ON i.id = ri.ingredient_id
     WHERE ri.recipe_id = ?
     ORDER BY ri.sort_order, i.name`,
    [recipeId]
  );
  return rows;
}

// Az alábbi függvények egy tranzakció kapcsolatát (conn) kapják paraméterként.

async function insert(conn, userId, recipe) {
  const [result] = await conn.query(
    `INSERT INTO recipes
       (user_id, category_id, title, description, instructions,
        prep_time_minutes, cook_time_minutes, servings, difficulty, image_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      userId, recipe.categoryId, recipe.title, recipe.description, recipe.steps.join('\n'),
      recipe.prepTimeMinutes, recipe.cookTimeMinutes, recipe.servings, recipe.difficulty,
      recipe.imageUrl ?? null,
    ]
  );
  return result.insertId;
}

async function update(conn, id, recipe) {
  await conn.query(
    `UPDATE recipes SET
       category_id = ?, title = ?, description = ?, instructions = ?,
       prep_time_minutes = ?, cook_time_minutes = ?, servings = ?, difficulty = ?, image_url = ?
     WHERE id = ?`,
    [
      recipe.categoryId, recipe.title, recipe.description, recipe.steps.join('\n'),
      recipe.prepTimeMinutes, recipe.cookTimeMinutes, recipe.servings, recipe.difficulty,
      recipe.imageUrl ?? null, id,
    ]
  );
}

// A hozzávalókat egyszerűbb teljesen lecserélni, mint egyenként összehasonlítani.
async function replaceIngredients(conn, recipeId, ingredients) {
  await conn.query('DELETE FROM recipe_ingredients WHERE recipe_id = ?', [recipeId]);

  for (const [index, ingredient] of ingredients.entries()) {
    // Ha az alapanyag még nem létezik, felvesszük (az egyedi név miatt az IGNORE nem duplikál).
    await conn.query('INSERT IGNORE INTO ingredients (name) VALUES (?)', [ingredient.name]);
    const [[{ id: ingredientId }]] = await conn.query('SELECT id FROM ingredients WHERE name = ?', [ingredient.name]);

    await conn.query(
      `INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit, note, sort_order)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [recipeId, ingredientId, ingredient.quantity ?? null, ingredient.unit || null, ingredient.note || null, index + 1]
    );
  }
}

async function remove(id) {
  // A hozzávalók, értékelések, kommentek, kedvencek az ON DELETE CASCADE miatt törlődnek.
  const [result] = await pool.query('DELETE FROM recipes WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = {
  findAll,
  findFavoritesOf,
  findByIngredients,
  exists,
  findById,
  findOwnerId,
  findIngredients,
  insert,
  update,
  replaceIngredients,
  remove,
  ORDER_BY,
};
