// /api/favorites – a bejelentkezett felhasználó kedvenc receptjei.
const express = require('express');
const router = express.Router();

const { pool } = require('../db');
const { hiba, lapozas, lapozasiAdatok } = require('../segedek');
const { csakBejelentkezve } = require('../middleware/jogosultsag');
const { RECEPT_SELECT, receptObjektum } = require('../receptAdatok');
const { idSzabaly, lapozasSzabalyok } = require('../validation/kozos');
const validate = require('../middleware/validate');

// Minden kedvenc-művelethez be kell jelentkezni.
router.use(csakBejelentkezve);

// GET /api/favorites?page=1 – a legutóbb mentett elöl
router.get('/', lapozasSzabalyok, validate, async (req, res) => {
  const { page, limit, offset } = lapozas(req.query, 12);
  const [sorok] = await pool.query(
    `${RECEPT_SELECT}
     JOIN favorites fav ON fav.recipe_id = r.id AND fav.user_id = ?
     ORDER BY fav.created_at DESC, r.id DESC
     LIMIT ? OFFSET ?`,
    [req.user.id, limit, offset]
  );
  const [[{ osszes }]] = await pool.query('SELECT COUNT(*) AS osszes FROM favorites WHERE user_id = ?', [req.user.id]);
  res.json({ success: true, data: { items: sorok.map(receptObjektum), pagination: lapozasiAdatok(page, limit, osszes) } });
});

// POST /api/favorites/5 – 201, ha most került be; 200, ha már benne volt (INSERT IGNORE)
router.post('/:recipeId', idSzabaly('recipeId'), validate, async (req, res) => {
  const receptId = req.params.recipeId;
  const [recept] = await pool.query('SELECT 1 FROM recipes WHERE id = ?', [receptId]);
  if (recept.length === 0) {
    return hiba(res, 404, 'RECIPE_NOT_FOUND', 'A recept nem található.');
  }
  const [eredmeny] = await pool.query('INSERT IGNORE INTO favorites (user_id, recipe_id) VALUES (?, ?)', [req.user.id, receptId]);
  res.status(eredmeny.affectedRows > 0 ? 201 : 200).json({ success: true, data: { recipeId: receptId, isFavorite: true } });
});

// DELETE /api/favorites/5
router.delete('/:recipeId', idSzabaly('recipeId'), validate, async (req, res) => {
  const [eredmeny] = await pool.query('DELETE FROM favorites WHERE user_id = ? AND recipe_id = ?', [req.user.id, req.params.recipeId]);
  if (eredmeny.affectedRows === 0) {
    return hiba(res, 404, 'FAVORITE_NOT_FOUND', 'A recept nincs a kedvenceid között.');
  }
  res.status(204).end();
});

module.exports = router;
