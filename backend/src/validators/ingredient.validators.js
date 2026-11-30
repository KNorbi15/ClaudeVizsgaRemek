const { query } = require('express-validator');

module.exports = {
  searchIngredients: [
    query('q').optional().trim().isLength({ max: 100 }).withMessage('A keresőszó legfeljebb 100 karakter.'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('A limit 1 és 50 között lehet.').toInt(),
  ],
};
