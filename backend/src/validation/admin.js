const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { idSzabaly } = require('./kozos');

const aktivValidation = [
  idSzabaly(),
  body('isActive').isBoolean({ strict: true }).withMessage('Az isActive értéke true vagy false.').toBoolean(),
  validate,
];

module.exports = { aktivValidation };
