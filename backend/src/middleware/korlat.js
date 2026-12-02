// Próbálkozások korlátozása (jelszó-találgatás ellen): egy IP-címről 15 percen belül
// csak korlátozott számú bejelentkezés / regisztráció indítható.
const { rateLimit } = require('express-rate-limit');
const config = require('../config');
const { hiba } = require('../segedek');

function probalkozasKorlat(limit = config.auth.rateLimit) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    handler: (req, res) => hiba(res, 429, 'TOO_MANY_REQUESTS', 'Túl sok próbálkozás. Próbáld újra 15 perc múlva!'),
  });
}

module.exports = probalkozasKorlat;
