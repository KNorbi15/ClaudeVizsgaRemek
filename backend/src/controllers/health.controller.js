const db = require('../config/db');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/response');

// GET /api/health – állapotjelzés: fut-e a szerver, és elérhető-e az adatbázis.
// Ha az adatbázis nem érhető el, 503-as (Service Unavailable) hibát ad.
async function getHealth(req, res) {
  const databaseUp = await db.ping();
  if (!databaseUp) {
    throw new AppError(503, 'DATABASE_UNAVAILABLE', 'Az adatbázis nem érhető el.');
  }

  sendSuccess(res, {
    status: 'ok',
    database: 'connected',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
}

module.exports = { getHealth };
