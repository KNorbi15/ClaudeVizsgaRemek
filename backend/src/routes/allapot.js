// GET /api/health – fut-e a szerver, és elérhető-e az adatbázis.
const express = require('express');
const router = express.Router();

const db = require('../db');
const { hiba } = require('../segedek');

router.get('/', async (req, res) => {
  if (!(await db.ping())) {
    return hiba(res, 503, 'DATABASE_UNAVAILABLE', 'Az adatbázis nem érhető el.');
  }
  res.json({
    success: true,
    data: {
      status: 'ok',
      database: 'connected',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

module.exports = router;
