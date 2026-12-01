// /api/users – saját profil, jelszócsere, mások nyilvános profilja.
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');

const config = require('../config');
const { pool } = require('../db');
const { hiba, tokenHash, felhasznaloObjektum } = require('../segedek');
const { csakBejelentkezve } = require('../middleware/jogosultsag');
const { idValidation } = require('../validation/kozos');
const { profilValidation, jelszoValidation } = require('../validation/auth');

// A /me útvonalaknak a /:id előtt kell lenniük, különben a "me" szöveget azonosítónak venné.

// GET /api/users/me – a saját adatok
router.get('/me', csakBejelentkezve, async (req, res) => {
  const [sorok] = await pool.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
  res.json({ success: true, data: felhasznaloObjektum(sorok[0]) });
});

// PUT /api/users/me – név, bemutatkozás, profilkép módosítása
router.put('/me', csakBejelentkezve, profilValidation, async (req, res) => {
  const { displayName, bio, avatarUrl } = req.body;
  await pool.query('UPDATE users SET display_name = ?, bio = ?, avatar_url = ? WHERE id = ?', [
    displayName || null,
    bio || null,
    avatarUrl || null,
    req.user.id,
  ]);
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
  await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [ujHash, req.user.id]);

  // Biztonsági okból minden MÁS eszközön kijelentkeztetjük (a mostani munkamenet megmarad).
  const token = req.cookies[config.auth.sessionCookie];
  await pool.query('DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?', [req.user.id, token ? tokenHash(token) : '']);
  res.status(204).end();
});

// GET /api/users/3 – nyilvános profil (e-mail cím nélkül)
router.get('/:id', idValidation, async (req, res) => {
  const [sorok] = await pool.query(
    `SELECT u.id, u.username, u.display_name, u.bio, u.avatar_url, u.created_at,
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
      avatarUrl: sor.avatar_url,
      createdAt: sor.created_at,
      recipeCount: sor.recipe_count,
    },
  });
});

module.exports = router;
