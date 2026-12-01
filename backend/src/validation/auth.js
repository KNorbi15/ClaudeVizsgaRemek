// Regisztráció, bejelentkezés és profil szabályai.
const { body } = require('express-validator');
const validate = require('../middleware/validate');

// A bcrypt csak az első 72 bájtot veszi figyelembe, ezért ennél hosszabb jelszót nem engedünk.
function jelszoSzabaly(mezo) {
  return body(mezo)
    .isString()
    .isLength({ min: 8, max: 72 }).withMessage('A jelszó 8–72 karakter hosszú legyen.')
    .matches(/[A-Za-zÁÉÍÓÖŐÚÜŰáéíóöőúüű]/).withMessage('A jelszóban legyen legalább egy betű.')
    .matches(/\d/).withMessage('A jelszóban legyen legalább egy számjegy.');
}

const emailSzabaly = body('email')
  .isString().trim().toLowerCase()
  .isEmail().withMessage('Érvényes e-mail címet adj meg.')
  .isLength({ max: 255 });

const nevSzabaly = body('displayName')
  .optional({ values: 'falsy' })
  .isString().trim()
  .isLength({ max: 100 }).withMessage('A megjelenített név legfeljebb 100 karakter.');

const registerValidation = [
  body('username')
    .isString().trim()
    .matches(/^[A-Za-z0-9_.]{3,30}$/).withMessage('A felhasználónév 3–30 karakter: betű (ékezet nélkül), szám, pont vagy aláhúzás.'),
  emailSzabaly,
  jelszoSzabaly('password'),
  nevSzabaly,
  validate,
];

const loginValidation = [
  emailSzabaly,
  body('password').isString().notEmpty().withMessage('Add meg a jelszót.'),
  validate,
];

const profilValidation = [
  nevSzabaly,
  body('bio').optional({ values: 'falsy' }).isString().trim().isLength({ max: 500 }).withMessage('A bemutatkozás legfeljebb 500 karakter.'),
  body('avatarUrl')
    .optional({ values: 'falsy' })
    .isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('A profilkép címe http(s):// kezdetű, érvényes cím legyen.')
    .isLength({ max: 500 }),
  validate,
];

const jelszoValidation = [
  body('currentPassword').isString().notEmpty().withMessage('Add meg a jelenlegi jelszót.'),
  jelszoSzabaly('newPassword'),
  validate,
];

module.exports = { registerValidation, loginValidation, profilValidation, jelszoValidation };
