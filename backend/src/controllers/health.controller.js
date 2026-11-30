const { sendSuccess } = require('../utils/response');

// GET /api/health – egyszerű állapotjelzés: fut-e a szerver.
// A 2. szakasztól az adatbázis-kapcsolat állapotát is visszaadja majd.
function getHealth(req, res) {
  sendSuccess(res, {
    status: 'ok',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
}

module.exports = { getHealth };
