const config = require('../config');
const AppError = require('../utils/AppError');

// Adatbázis-hibák, amelyeket érthető üzenetre fordítunk (pl. nem fut a MySQL, vagy
// a táblák hiányoznak / elavultak, mert nem futott le az "npm run db:reset").
const DB_UNAVAILABLE = ['ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', 'PROTOCOL_CONNECTION_LOST', 'ER_ACCESS_DENIED_ERROR'];
const DB_NOT_READY = ['ER_BAD_DB_ERROR', 'ER_NO_SUCH_TABLE', 'ER_BAD_FIELD_ERROR'];

function translateDatabaseError(err) {
  if (DB_UNAVAILABLE.includes(err.code)) {
    return new AppError(503, 'DATABASE_UNAVAILABLE',
      'Az adatbázis nem érhető el. Ellenőrizd, hogy fut-e a MySQL (XAMPP), és jók-e a backend/.env beállításai.');
  }
  if (DB_NOT_READY.includes(err.code)) {
    return new AppError(503, 'DATABASE_NOT_READY',
      'Az adatbázis hiányos vagy elavult. Futtasd a backend mappában: npm run db:reset');
  }
  return null;
}

// Központi hibakezelő. Az Express onnan ismeri fel, hogy 4 paramétere van.
// Express 5-ben az async route-okban dobott hibák is automatikusan ide érkeznek.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Hibás JSON a kérés törzsében (express.json() dobja)
  if (err.type === 'entity.parse.failed') {
    err = new AppError(400, 'INVALID_JSON', 'A kérés törzse nem érvényes JSON.');
  }
  // Túl nagy kéréstörzs (express.json limit: 100 kB)
  if (err.type === 'entity.too.large') {
    err = new AppError(413, 'PAYLOAD_TOO_LARGE', 'A kérés túl nagy.');
  }

  const databaseError = translateDatabaseError(err);
  if (databaseError) {
    if (!config.isTest) {
      console.error(`Adatbázis-hiba: ${err.code} – ${err.message}`);
    }
    err = databaseError;
  }

  const isKnown = err instanceof AppError;
  const statusCode = isKnown ? err.statusCode : 500;

  // Váratlan hibát naplózunk, de a részleteit nem adjuk ki a kliensnek.
  if (!isKnown && !config.isTest) {
    console.error(err);
  }

  const body = {
    success: false,
    error: {
      code: isKnown ? err.code : 'INTERNAL_ERROR',
      message: isKnown ? err.message : 'Váratlan szerverhiba történt.',
    },
  };
  if (isKnown && err.details) {
    body.error.details = err.details;
  }

  res.status(statusCode).json(body);
}

module.exports = errorHandler;
