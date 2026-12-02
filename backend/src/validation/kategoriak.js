const { body } = require('express-validator');
const validate = require('../middleware/validate');

const kategoriaValidation = [
  body('name').isString().trim().isLength({ min: 2, max: 50 }).withMessage('A név 2–50 karakter hosszú legyen.'),
  validate,
];

module.exports = { kategoriaValidation };
