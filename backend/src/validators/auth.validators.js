const { body } = require('express-validator');
const { idParam } = require('./common.validators');

// A bcrypt csak az első 72 bájtot veszi figyelembe, ezért ennél hosszabb jelszót nem engedünk.
const passwordRule = (field) =>
  body(field)
    .isString()
    .isLength({ min: 8, max: 72 }).withMessage('A jelszó 8–72 karakter hosszú legyen.')
    .matches(/[A-Za-zÁÉÍÓÖŐÚÜŰáéíóöőúüű]/).withMessage('A jelszóban legyen legalább egy betű.')
    .matches(/\d/).withMessage('A jelszóban legyen legalább egy számjegy.');

const emailRule = body('email')
  .isString().trim().toLowerCase()
  .isEmail().withMessage('Érvényes e-mail címet adj meg.')
  .isLength({ max: 255 });

const profileRules = [
  body('displayName').optional({ values: 'falsy' }).isString().trim().isLength({ max: 100 }).withMessage('A megjelenített név legfeljebb 100 karakter.'),
  body('bio').optional({ values: 'falsy' }).isString().trim().isLength({ max: 500 }).withMessage('A bemutatkozás legfeljebb 500 karakter.'),
  body('avatarUrl')
    .optional({ values: 'falsy' })
    .isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('A profilkép URL-je http(s):// kezdetű, érvényes cím legyen.')
    .isLength({ max: 500 }),
];

module.exports = {
  register: [
    body('username')
      .isString().trim()
      .matches(/^[A-Za-z0-9_.]{3,30}$/).withMessage('A felhasználónév 3–30 karakter: betű (ékezet nélkül), szám, pont vagy aláhúzás.'),
    emailRule,
    passwordRule('password'),
    body('displayName').optional({ values: 'falsy' }).isString().trim().isLength({ max: 100 }).withMessage('A megjelenített név legfeljebb 100 karakter.'),
  ],
  login: [
    emailRule,
    body('password').isString().notEmpty().withMessage('Add meg a jelszót.'),
  ],
  updateProfile: profileRules,
  changePassword: [
    body('currentPassword').isString().notEmpty().withMessage('Add meg a jelenlegi jelszót.'),
    passwordRule('newPassword'),
  ],
  getUser: [idParam()],
};
