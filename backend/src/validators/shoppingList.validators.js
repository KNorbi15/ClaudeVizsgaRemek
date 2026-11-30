const { body } = require('express-validator');
const { idParam } = require('./common.validators');

const nameRule = body('name').isString().trim().isLength({ min: 1, max: 100 }).withMessage('A név 1–100 karakter hosszú legyen.');
const quantityRule = body('quantity')
  .optional({ values: 'null' })
  .isFloat({ gt: 0, max: 999999 }).withMessage('A mennyiség pozitív szám legyen.')
  .toFloat();
const unitRule = body('unit').optional({ values: 'null' }).isString().trim().isLength({ max: 20 }).withMessage('A mértékegység legfeljebb 20 karakter.');

module.exports = {
  createList: [nameRule],
  fromRecipe: [
    body('recipeId').isInt({ min: 1 }).withMessage('Add meg a receptet.').toInt(),
    body('servings').optional({ values: 'null' }).isInt({ min: 1, max: 50 }).withMessage('Az adagszám 1 és 50 között lehet.').toInt(),
    body('listId').optional({ values: 'null' }).isInt({ min: 1 }).withMessage('Érvénytelen lista.').toInt(),
  ],
  getList: [idParam()],
  renameList: [idParam(), nameRule],
  deleteList: [idParam()],
  addItem: [idParam(), nameRule, quantityRule, unitRule],
  updateItem: [
    idParam(),
    idParam('itemId'),
    body('isChecked').optional().isBoolean({ strict: true }).withMessage('Az isChecked értéke true vagy false.').toBoolean(),
    body('name').optional().isString().trim().isLength({ min: 1, max: 100 }).withMessage('A név 1–100 karakter hosszú legyen.'),
    quantityRule,
    unitRule,
  ],
  deleteItem: [idParam(), idParam('itemId')],
  clearChecked: [idParam()],
};
