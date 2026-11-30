const { body, query } = require('express-validator');
const { idParam } = require('./common.validators');

const pageRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('Az oldalszám legalább 1.').toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('A limit 1 és 50 között lehet.').toInt(),
];

module.exports = {
  listFavorites: pageRules,
  favorite: [idParam('recipeId')],
  rate: [idParam(), body('score').isInt({ min: 1, max: 5 }).withMessage('Az értékelés 1 és 5 közötti egész szám.').toInt()],
  unrate: [idParam()],
  listComments: [idParam(), ...pageRules],
  addComment: [
    idParam(),
    body('body').isString().trim().isLength({ min: 2, max: 1000 }).withMessage('A hozzászólás 2–1000 karakter hosszú legyen.'),
  ],
  deleteComment: [idParam()],
  setUserActive: [idParam(), body('isActive').isBoolean({ strict: true }).withMessage('Az isActive értéke true vagy false.').toBoolean()],
};
