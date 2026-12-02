// /api/ingredients – alapanyagok keresése és új alapanyag felvétele.
const express = require('express');
const router = express.Router();

const { pool } = require('../db');
const { likeVedelem } = require('../segedek');
const { csakBejelentkezve } = require('../middleware/jogosultsag');
const { keresesValidation, ujAlapanyagValidation } = require('../validation/alapanyagok');

// GET /api/ingredients?q=papr&limit=8 – elöl azok, amelyek a keresőszóval kezdődnek
router.get('/', keresesValidation, async (req, res) => {
  const limit = Number(req.query.limit) || 20;
  const kereses = (req.query.q || '').trim();

  if (!kereses) {
    const [sorok] = await pool.query('SELECT id, name FROM ingredients ORDER BY name LIMIT ?', [limit]);
    return res.json({ success: true, data: sorok });
  }
  const vedett = likeVedelem(kereses);
  const [sorok] = await pool.query(
    'SELECT id, name FROM ingredients WHERE name LIKE ? ORDER BY name LIKE ? DESC, name LIMIT ?',
    [`%${vedett}%`, `${vedett}%`, limit]
  );
  res.json({ success: true, data: sorok });
});

// POST /api/ingredients  { "name": "kókusztej" } – bejelentkezve.
// A név egyedi az adatbázisban, ezért INSERT IGNORE: ha már van ilyen, nem jön létre másik.
// Új alapanyagnál 201-et adunk, a már meglévőnél 200-at (és a meglévőt küldjük vissza).
router.post('/', csakBejelentkezve, ujAlapanyagValidation, async (req, res) => {
  const nev = req.body.name;
  const [eredmeny] = await pool.query('INSERT IGNORE INTO ingredients (name) VALUES (?)', [nev]);
  if (eredmeny.affectedRows > 0) {
    return res.status(201).json({ success: true, data: { id: eredmeny.insertId, name: nev } });
  }
  const [sorok] = await pool.query('SELECT id, name FROM ingredients WHERE name = ?', [nev]);
  res.json({ success: true, data: sorok[0] });
});

module.exports = router;
