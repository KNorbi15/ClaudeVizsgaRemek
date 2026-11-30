const AppError = require('../utils/AppError');

// Akkor fut le, ha egyik útvonal sem illeszkedett a kérésre.
function notFound(req, res, next) {
  next(new AppError(404, 'NOT_FOUND', `Az útvonal nem található: ${req.method} ${req.originalUrl}`));
}

module.exports = notFound;
