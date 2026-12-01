// /api/comments – hozzászólás törlése (a szerzője vagy admin, moderáció).
// A hozzászólások listázása és írása a receptek útvonalán van: /api/recipes/:id/comments
const express = require('express');
const router = express.Router();

const { pool } = require('../db');
const { hiba } = require('../segedek');
const { csakBejelentkezve, modosithatja } = require('../middleware/jogosultsag');
const { idValidation } = require('../validation/kozos');

// DELETE /api/comments/7
router.delete('/:id', csakBejelentkezve, idValidation, async (req, res) => {
  const [sorok] = await pool.query('SELECT user_id FROM comments WHERE id = ?', [req.params.id]);
  if (sorok.length === 0) {
    return hiba(res, 404, 'COMMENT_NOT_FOUND', 'A hozzászólás nem található.');
  }
  if (!modosithatja(req.user, sorok[0].user_id)) {
    return hiba(res, 403, 'FORBIDDEN', 'Csak a saját hozzászólásodat törölheted.');
  }
  await pool.query('DELETE FROM comments WHERE id = ?', [req.params.id]);
  res.status(204).end();
});

module.exports = router;
