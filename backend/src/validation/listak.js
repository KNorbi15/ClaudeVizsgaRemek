// A bevásárlólisták szabályai.
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { idSzabaly } = require('./kozos');

const nevSzabaly = body('name').isString().trim().isLength({ min: 1, max: 100 }).withMessage('A név 1–100 karakter hosszú legyen.');
const mennyisegSzabaly = body('quantity')
  .optional({ values: 'null' })
  .isFloat({ gt: 0, max: 999999 }).withMessage('A mennyiség pozitív szám legyen.')
  .toFloat();
const egysegSzabaly = body('unit').optional({ values: 'null' }).isString().trim().isLength({ max: 20 }).withMessage('A mértékegység legfeljebb 20 karakter.');

const ujListaValidation = [nevSzabaly, validate];

const receptbolValidation = [
  body('recipeId').isInt({ min: 1 }).withMessage('Add meg a receptet.').toInt(),
  body('servings').optional({ values: 'null' }).isInt({ min: 1, max: 50 }).withMessage('Az adagszám 1 és 50 között lehet.').toInt(),
  body('listId').optional({ values: 'null' }).isInt({ min: 1 }).withMessage('Érvénytelen lista.').toInt(),
  validate,
];

const atnevezesValidation = [idSzabaly(), nevSzabaly, validate];

const ujTetelValidation = [idSzabaly(), nevSzabaly, mennyisegSzabaly, egysegSzabaly, validate];

// PATCH: minden mező opcionális (pl. csak a kipipálás).
const tetelModositasValidation = [
  idSzabaly(),
  idSzabaly('itemId'),
  body('isChecked').optional().isBoolean({ strict: true }).withMessage('Az isChecked értéke true vagy false.').toBoolean(),
  body('name').optional().isString().trim().isLength({ min: 1, max: 100 }).withMessage('A név 1–100 karakter hosszú legyen.'),
  mennyisegSzabaly,
  egysegSzabaly,
  validate,
];

const tetelIdValidation = [idSzabaly(), idSzabaly('itemId'), validate];

module.exports = { ujListaValidation, receptbolValidation, atnevezesValidation, ujTetelValidation, tetelModositasValidation, tetelIdValidation };
