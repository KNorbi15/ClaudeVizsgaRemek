// /api/comments – hozzászólás törlése (a szerzője vagy admin, moderáció).
// A hozzászólások listázása és írása a receptek útvonalán van: /api/recipes/:id/comments
// A hozzászólás a reviews tábla body mezője, az :id a reviews sor azonosítója.
const express = require('express');
const router = express.Router();

const { pool } = require('../db');
const { hiba } = require('../segedek');
const { csakBejelentkezve, modosithatja } = require('../middleware/jogosultsag');
const { idValidation } = require('../validation/kozos');

// DELETE /api/comments/7
router.delete('/:id', csakBejelentkezve, idValidation, async (req, res) => {
  const [sorok] = await pool.query('SELECT user_id FROM reviews WHERE id = ? AND body IS NOT NULL', [req.params.id]);
  if (sorok.length === 0) {
    return hiba(res, 404, 'COMMENT_NOT_FOUND', 'A hozzászólás nem található.');
  }
  if (!modosithatja(req.user, sorok[0].user_id)) {
    return hiba(res, 403, 'FORBIDDEN', 'Csak a saját hozzászólásodat törölheted.');
  }
  // Csak a szöveget töröljük; ha csillagot sem adott, akkor az egész sort.
  await pool.query('UPDATE reviews SET body = NULL WHERE id = ?', [req.params.id]);
  await pool.query('DELETE FROM reviews WHERE id = ? AND score IS NULL', [req.params.id]);
  res.status(204).end();
});

module.exports = router;
