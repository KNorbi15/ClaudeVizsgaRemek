const { body, query } = require('express-validator');
const validate = require('../middleware/validate');

const keresesValidation = [
  query('q').optional().isLength({ max: 100 }).withMessage('A keresőszó legfeljebb 100 karakter.'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('A limit 1 és 50 között lehet.'),
  validate,
];

// A nevet kisbetűsre alakítjuk, és a többszörös szóközt egyre cseréljük („  Kókusz   Tej” → „kókusz tej”).
const ujAlapanyagValidation = [
  body('name')
    .isString().withMessage('Add meg az alapanyag nevét.')
    .trim()
    .customSanitizer((ertek) => ertek.replace(/\s+/g, ' ').toLowerCase())
    .isLength({ min: 2, max: 100 }).withMessage('Az alapanyag neve 2–100 karakter legyen.')
    .matches(/^[\p{L}\d][\p{L}\d ,.'()%-]*$/u).withMessage('Az alapanyag neve betűvel vagy számmal kezdődjön, és ne legyen benne különleges jel.'),
  validate,
];

module.exports = { keresesValidation, ujAlapanyagValidation };
