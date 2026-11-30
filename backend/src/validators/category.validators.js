const { body } = require('express-validator');
const { idParam } = require('./common.validators');

const categoryBody = [
  body('name').isString().trim().isLength({ min: 2, max: 50 }).withMessage('A név 2–50 karakter hosszú legyen.'),
  body('slug')
    .isString().trim().toLowerCase()
    .matches(/^[a-z0-9]+(-[a-z0-9]+)*$/).withMessage('A slug csak ékezet nélküli kisbetűt, számot és kötőjelet tartalmazhat (pl. "foetel").')
    .isLength({ max: 60 }),
  body('description').optional({ values: 'null' }).isString().trim().isLength({ max: 255 }).withMessage('A leírás legfeljebb 255 karakter.'),
];

module.exports = {
  createCategory: categoryBody,
  updateCategory: [idParam(), ...categoryBody],
  deleteCategory: [idParam()],
};
