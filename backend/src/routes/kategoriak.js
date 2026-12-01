// /api/categories – listázás bárkinek; létrehozás, módosítás, törlés csak adminnak.
const express = require('express');
const router = express.Router();

const { pool } = require('../db');
const { hiba } = require('../segedek');
const { csakAdmin } = require('../middleware/jogosultsag');
const { idValidation } = require('../validation/kozos');
const { kategoriaValidation } = require('../validation/kategoriak');

const KATEGORIA_SELECT = `
  SELECT c.id, c.name, c.slug, c.description,
         (SELECT COUNT(*) FROM recipes r WHERE r.category_id = c.id) AS recipe_count
  FROM categories c`;

function kategoriaObjektum(sor) {
  return { id: sor.id, name: sor.name, slug: sor.slug, description: sor.description, recipeCount: sor.recipe_count };
}

// Az adatbázis hibakódjait érthető válaszra fordítjuk.
// ER_DUP_ENTRY: már van ilyen név (UNIQUE); ER_ROW_IS_REFERENCED_2: receptek hivatkoznak rá (idegen kulcs).
function adatbazisHiba(res, err) {
  if (err.code === 'ER_DUP_ENTRY') {
    return hiba(res, 409, 'CATEGORY_EXISTS', 'Már létezik kategória ezzel a névvel vagy azonosítóval.');
  }
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return hiba(res, 409, 'CATEGORY_IN_USE', 'A kategória nem törölhető, mert receptek tartoznak hozzá.');
  }
  throw err;
}

// GET /api/categories – ábécérendben, receptszámmal
router.get('/', async (req, res) => {
  const [sorok] = await pool.query(`${KATEGORIA_SELECT} ORDER BY c.name`);
  res.json({ success: true, data: sorok.map(kategoriaObjektum) });
});

// POST /api/categories
router.post('/', csakAdmin, kategoriaValidation, async (req, res) => {
  const { name, slug, description } = req.body;
  try {
    const [eredmeny] = await pool.query('INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)', [
      name,
      slug,
      description || null,
    ]);
    const [sorok] = await pool.query(`${KATEGORIA_SELECT} WHERE c.id = ?`, [eredmeny.insertId]);
    res.location(`/api/categories/${eredmeny.insertId}`);
    res.status(201).json({ success: true, data: kategoriaObjektum(sorok[0]) });
  } catch (err) {
    adatbazisHiba(res, err);
  }
});

// PUT /api/categories/3
router.put('/:id', csakAdmin, idValidation, kategoriaValidation, async (req, res) => {
  const { name, slug, description } = req.body;
  try {
    const [eredmeny] = await pool.query('UPDATE categories SET name = ?, slug = ?, description = ? WHERE id = ?', [
      name,
      slug,
      description || null,
      req.params.id,
    ]);
    if (eredmeny.affectedRows === 0) {
      return hiba(res, 404, 'CATEGORY_NOT_FOUND', 'A kategória nem található.');
    }
    const [sorok] = await pool.query(`${KATEGORIA_SELECT} WHERE c.id = ?`, [req.params.id]);
    res.json({ success: true, data: kategoriaObjektum(sorok[0]) });
  } catch (err) {
    adatbazisHiba(res, err);
  }
});

// DELETE /api/categories/3 – csak akkor sikerül, ha nincs benne recept
router.delete('/:id', csakAdmin, idValidation, async (req, res) => {
  try {
    const [eredmeny] = await pool.query('DELETE FROM categories WHERE id = ?', [req.params.id]);
    if (eredmeny.affectedRows === 0) {
      return hiba(res, 404, 'CATEGORY_NOT_FOUND', 'A kategória nem található.');
    }
    res.status(204).end();
  } catch (err) {
    adatbazisHiba(res, err);
  }
});

module.exports = router;
