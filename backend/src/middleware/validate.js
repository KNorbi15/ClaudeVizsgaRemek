const { validationResult, matchedData } = require('express-validator');
const AppError = require('../utils/AppError');

// Az express-validator szabályai után fut: ha volt hiba, 400-as választ ad
// mezőnkénti hibalistával. Ha nem, a már ellenőrzött és átalakított adatokat
// a req.validated mezőbe teszi, így a controller csak megbízható adatot kap.
function validate(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const details = result.array().map((error) => ({
      field: error.path,
      message: error.msg,
    }));
    return next(new AppError(400, 'VALIDATION_ERROR', 'Hibás bemeneti adatok.', details));
  }
  req.validated = matchedData(req);
  next();
}

module.exports = validate;
