const { param } = require('express-validator');

// Útvonal-paraméter (pl. /api/recipes/:id) ellenőrzése: pozitív egész szám.
const idParam = (name = 'id') =>
  param(name).isInt({ min: 1 }).withMessage('Az azonosítónak pozitív egész számnak kell lennie.').toInt();

module.exports = { idParam };
