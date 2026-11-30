const config = require('../config');
const AppError = require('../utils/AppError');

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
