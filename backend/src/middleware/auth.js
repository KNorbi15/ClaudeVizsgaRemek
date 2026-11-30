const AppError = require('../utils/AppError');

// Csak bejelentkezett felhasználó érheti el a végpontot.
function requireAuth(req, res, next) {
  if (!req.user) {
    return next(new AppError(401, 'UNAUTHENTICATED', 'A művelethez be kell jelentkezni.'));
  }
  next();
}

// Csak a megadott szerepkörű felhasználó érheti el (pl. requireRole('admin')).
function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError(401, 'UNAUTHENTICATED', 'A művelethez be kell jelentkezni.'));
    }
    if (req.user.role !== role) {
      return next(new AppError(403, 'FORBIDDEN', 'Nincs jogosultságod ehhez a művelethez.'));
    }
    next();
  };
}

module.exports = { requireAuth, requireRole };
