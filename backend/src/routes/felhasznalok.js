// /api/users – saját profil, jelszócsere, mások nyilvános profilja.
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');

const config = require('../config');
const { pool } = require('../db');
const { hiba, felhasznaloObjektum } = require('../segedek');
const { csakBejelentkezve } = require('../middleware/jogosultsag');
const { idValidation } = require('../validation/kozos');
const { profilValidation, jelszoValidation } = require('../validation/auth');

// A /me útvonalaknak a /:id előtt kell lenniük, különben a "me" szöveget azonosítónak venné.

// GET /api/users/me – a saját adatok
router.get('/me', csakBejelentkezve, async (req, res) => {
  const [sorok] = await pool.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
  res.json({ success: true, data: felhasznaloObjektum(sorok[0]) });
});

// PUT /api/users/me – név és bemutatkozás módosítása
router.put('/me', csakBejelentkezve, profilValidation, async (req, res) => {
  const { displayName, bio } = req.body;
  await pool.query('UPDATE users SET display_name = ?, bio = ? WHERE id = ?', [displayName || null, bio || null, req.user.id]);
  const [sorok] = await pool.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
  res.json({ success: true, data: felhasznaloObjektum(sorok[0]) });
});

// PUT /api/users/me/password – jelszócsere a régi jelszó megadásával
router.put('/me/password', csakBejelentkezve, jelszoValidation, async (req, res) => {
  const [[sor]] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
  if (!(await bcrypt.compare(req.body.currentPassword, sor.password_hash))) {
    return hiba(res, 400, 'VALIDATION_ERROR', 'Hibás bemeneti adatok.', [
      { field: 'currentPassword', message: 'A jelenlegi jelszó nem megfelelő.' },
    ]);
  }
  const ujHash = await bcrypt.hash(req.body.newPassword, config.auth.bcryptRounds);
  // Egy felhasználónak egyszerre csak egy munkamenete lehet (users.session_token), ezért más eszközön
  // most nem lehet bejelentkezve: a mostani munkamenet marad, másik nincs, amit törölni kellene.
  await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [ujHash, req.user.id]);
  res.status(204).end();
});

// GET /api/users/3 – nyilvános profil (e-mail cím nélkül)
router.get('/:id', idValidation, async (req, res) => {
  const [sorok] = await pool.query(
    `SELECT u.id, u.username, u.display_name, u.bio, u.created_at,
            (SELECT COUNT(*) FROM recipes r WHERE r.user_id = u.id) AS recipe_count
     FROM users u
     WHERE u.id = ? AND u.is_active = TRUE`,
    [req.params.id]
  );
  if (sorok.length === 0) {
    return hiba(res, 404, 'USER_NOT_FOUND', 'A felhasználó nem található.');
  }
  const sor = sorok[0];
  res.json({
    success: true,
    data: {
      id: sor.id,
      username: sor.username,
      displayName: sor.display_name,
      bio: sor.bio,
      createdAt: sor.created_at,
      recipeCount: sor.recipe_count,
    },
  });
});

module.exports = router;
