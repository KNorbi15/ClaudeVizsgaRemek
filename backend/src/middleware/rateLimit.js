// Próbálkozások korlátozása (brute force támadás ellen): egy IP-címről
// 15 percen belül csak korlátozott számú bejelentkezés / regisztráció indítható.
const { rateLimit } = require('express-rate-limit');
const config = require('../config');
const AppError = require('../utils/AppError');

function createAuthLimiter(limit = config.auth.rateLimit) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res, next) => {
      next(new AppError(429, 'TOO_MANY_REQUESTS', 'Túl sok próbálkozás. Próbáld újra 15 perc múlva!'));
    },
  });
}

module.exports = { createAuthLimiter };
