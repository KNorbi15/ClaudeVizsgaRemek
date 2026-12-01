const { body, query } = require('express-validator');

module.exports = {
  searchIngredients: [
    query('q').optional().trim().isLength({ max: 100 }).withMessage('A keresőszó legfeljebb 100 karakter.'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('A limit 1 és 50 között lehet.').toInt(),
  ],
  // A nevet kisbetűsre alakítjuk, és a többszörös szóközt egyre cseréljük, mint a receptnél.
  createIngredient: [
    body('name')
      .isString().withMessage('Add meg az alapanyag nevét.')
      .trim()
      .customSanitizer((value) => value.replace(/\s+/g, ' ').toLowerCase())
      .isLength({ min: 2, max: 100 }).withMessage('Az alapanyag neve 2–100 karakter legyen.')
      .matches(/^[\p{L}\d][\p{L}\d ,.'()%-]*$/u).withMessage('Az alapanyag neve betűkkel vagy számmal kezdődjön, és ne tartalmazzon különleges jeleket.'),
  ],
};
