// /api/admin – felhasználók kezelése (csak adminnak).
const express = require('express');
const router = express.Router();

const { pool } = require('../db');
const { hiba, felhasznaloObjektum } = require('../segedek');
const { csakAdmin } = require('../middleware/jogosultsag');
const { aktivValidation } = require('../validation/admin');

router.use(csakAdmin);

// GET /api/admin/users – minden felhasználó, receptszámmal
router.get('/users', async (req, res) => {
  const [sorok] = await pool.query(
    `SELECT u.*, (SELECT COUNT(*) FROM recipes r WHERE r.user_id = u.id) AS recipe_count
     FROM users u
     ORDER BY u.created_at DESC, u.id DESC`
  );
  res.json({ success: true, data: sorok.map((sor) => ({ ...felhasznaloObjektum(sor), recipeCount: sor.recipe_count })) });
});

// PATCH /api/admin/users/3  { "isActive": false } – letiltás / engedélyezés.
// Letiltáskor a munkamenete is törlődik, így azonnal kijelentkezik.
router.patch('/users/:id', aktivValidation, async (req, res) => {
  const id = req.params.id;
  if (id === req.user.id) {
    return hiba(res, 400, 'CANNOT_MODIFY_SELF', 'Saját magadat nem tilthatod le.');
  }
  const [eredmeny] = await pool.query('UPDATE users SET is_active = ? WHERE id = ?', [req.body.isActive, id]);
  if (eredmeny.affectedRows === 0) {
    return hiba(res, 404, 'USER_NOT_FOUND', 'A felhasználó nem található.');
  }
  if (!req.body.isActive) {
    await pool.query('UPDATE users SET session_token = NULL, session_expires = NULL WHERE id = ?', [id]);
  }
  const [sorok] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
  res.json({ success: true, data: felhasznaloObjektum(sorok[0]) });
});

module.exports = router;
