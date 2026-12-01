// Hibakezelés: ismeretlen útvonal (404) és a váratlan hibák egységes JSON válasza.
const config = require('../config');
const { hiba } = require('../segedek');

// Akkor fut le, ha egyik útvonal sem illeszkedett a kérésre.
function nemTalalhato(req, res) {
  hiba(res, 404, 'NOT_FOUND', `Az útvonal nem található: ${req.method} ${req.originalUrl}`);
}

// Központi hibakezelő: az Express a 4 paraméterből ismeri fel.
// Express 5-ben az async kezelőkben dobott hibák is automatikusan ide érkeznek.
// eslint-disable-next-line no-unused-vars
function hibakezelo(err, req, res, next) {
  // Hibás JSON vagy túl nagy kéréstörzs (az express.json() jelzi)
  if (err.type === 'entity.parse.failed') {
    return hiba(res, 400, 'INVALID_JSON', 'A kérés törzse nem érvényes JSON.');
  }
  if (err.type === 'entity.too.large') {
    return hiba(res, 413, 'PAYLOAD_TOO_LARGE', 'A kérés túl nagy.');
  }

  if (!config.isTest) {
    console.error(err);
  }

  // Adatbázis-hibák érthető üzenettel (pl. nem fut a MySQL, vagy nem futott le a db:reset)
  if (['ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', 'PROTOCOL_CONNECTION_LOST', 'ER_ACCESS_DENIED_ERROR'].includes(err.code)) {
    return hiba(res, 503, 'DATABASE_UNAVAILABLE',
      'Az adatbázis nem érhető el. Ellenőrizd, hogy fut-e a MySQL (XAMPP), és jók-e a backend/.env beállításai.');
  }
  if (['ER_BAD_DB_ERROR', 'ER_NO_SUCH_TABLE', 'ER_BAD_FIELD_ERROR'].includes(err.code)) {
    return hiba(res, 503, 'DATABASE_NOT_READY', 'Az adatbázis hiányos vagy elavult. Futtasd a backend mappában: npm run db:reset');
  }

  // Minden más: 500, a belső részleteket nem adjuk ki a böngészőnek.
  hiba(res, 500, 'INTERNAL_ERROR', 'Váratlan szerverhiba történt.');
}

module.exports = { nemTalalhato, hibakezelo };
