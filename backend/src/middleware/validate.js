// Az express-validator szabályai után fut (minden szabálylista utolsó eleme).
// Ha volt hiba, 400-as választ ad mezőnkénti hibalistával, különben továbbengedi a kérést.
const { validationResult } = require('express-validator');
const { hiba } = require('../segedek');

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // Ha egy szabályhoz nem írtunk saját üzenetet, az express-validator angolul írna („Invalid value”),
    // ezért azt magyar szövegre cseréljük.
    const reszletek = errors.array().map((e) => ({
      field: e.path,
      message: e.msg === 'Invalid value' ? 'Érvénytelen érték.' : e.msg,
    }));
    return hiba(res, 400, 'VALIDATION_ERROR', 'Hibás bemeneti adatok.', reszletek);
  }
  next();
}

module.exports = validate;
